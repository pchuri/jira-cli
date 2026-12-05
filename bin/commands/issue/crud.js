const chalk = require('chalk');
const fs = require('fs');
const path = require('path');
const {
  createIssuesTable,
  displayIssueDetails,
  formatIssueAsMarkdown,
  buildJQL
} = require('../../../lib/utils');
const { readDescriptionFile } = require('./shared');

// Quote a value for POSIX shells so a printed continuation hint can be pasted
// safely; the token itself is only ever sent to Jira as request data.
function shellQuote(value) {
  return `'${String(value).replace(/'/g, '\'\\\'\'')}'`;
}

function parseStartAt(value) {
  if (value === undefined) return undefined;
  if (!/^\d+$/.test(String(value).trim())) {
    throw new Error(`Invalid --start-at value: ${JSON.stringify(value)}. Use a non-negative integer.`);
  }
  return Number(String(value).trim());
}

function printContinuationHint(io, result, startAt) {
  const issues = Array.isArray(result.issues) ? result.issues : [];
  const hasCursor = result.nextPageToken !== undefined && result.nextPageToken !== null;
  if (result.isLast === false || (hasCursor && result.isLast !== true)) {
    // Jira Cloud enhanced search: no invented total, just the cursor.
    io.info('More issues are available.');
    io.info(`Next page token: ${result.nextPageToken}`);
    io.info(`Re-run the same command with --next-page-token ${shellQuote(result.nextPageToken)} to see the next page.`);
    return;
  }
  if (typeof result.total === 'number') {
    const offset = typeof result.startAt === 'number' ? result.startAt : (startAt || 0);
    if (result.total > issues.length) {
      io.info(`Showing ${issues.length} of ${result.total} total issues`);
    }
    const next = offset + issues.length;
    if (issues.length > 0 && next < result.total) {
      io.info(`Re-run the same command with --start-at ${next} to see the next page.`);
    }
  }
}

async function listIssues(client, io, options) {
  const spinner = io.spinner('Fetching issues...');

  try {
    if (options.nextPageToken !== undefined && options.startAt !== undefined) {
      throw new Error('Use either --next-page-token (Jira Cloud) or --start-at (Server/Data Center), not both.');
    }
    const startAt = parseStartAt(options.startAt);
    const jql = buildJQL(options);
    const limit = parseInt(options.limit) || 20;
    const searchOptions = { maxResults: limit };
    if (options.nextPageToken !== undefined) searchOptions.nextPageToken = options.nextPageToken;
    if (startAt !== undefined) searchOptions.startAt = startAt;
    const result = await client.searchIssues(jql, searchOptions);

    spinner.stop();

    if (result.issues.length === 0) {
      io.info('No issues found');
      printContinuationHint(io, result, startAt);
      return;
    }

    io.out(chalk.bold(`\nFound ${result.issues.length} issues (showing ${Math.min(result.issues.length, limit)}):\n`));

    const table = createIssuesTable(result.issues);
    io.out(table.toString());

    printContinuationHint(io, result, startAt);

  } catch (err) {
    spinner.stop();
    throw err;
  }
}

async function getIssue(client, io, issueKey, options = {}) {
  const spinner = io.spinner(`Fetching issue ${issueKey}...`);

  try {
    const issue = await client.getIssue(issueKey);
    spinner.stop();

    if (options.output) {
      const outputPath = path.resolve(options.output);
      const content = formatIssueAsMarkdown(issue);

      fs.writeFileSync(outputPath, content, 'utf8');
      io.success(`Issue ${issueKey} saved to ${outputPath}`);
    } else if (options.format === 'markdown') {
      const markdown = formatIssueAsMarkdown(issue);
      io.out('\n' + markdown);
    } else {
      displayIssueDetails(issue, io);
    }

  } catch (err) {
    spinner.stop();
    throw err;
  }
}

function parseDueDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  const date = new Date(0);
  if (match) {
    date.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  if (!match || date.toISOString().slice(0, 10) !== value) {
    throw new Error(`Invalid --due value: ${JSON.stringify(value)}. Use a calendar date in YYYY-MM-DD format.`);
  }
  return value;
}

async function createIssue(client, io, factory, options = {}) {
  const config = factory.getConfig();

  if (!options.project || !options.type || !options.summary) {
    throw new Error(
      'Missing required options for creating an issue.\n\n' +
      'Usage: jira issue create --project <KEY> --type <TYPE> --summary <TEXT>\n\n' +
      'Required options:\n' +
      '  --project <KEY>         Project key (e.g., TEST, PROJ)\n' +
      '  --type <TYPE>           Issue type (e.g., Bug, Story, Task)\n' +
      '  --summary <TEXT>        Issue summary\n\n' +
      'Optional:\n' +
      '  --description <TEXT>    Issue description\n' +
      '  --description-file <PATH>  Read description from file\n' +
      '  --assignee <USER>       Cloud account ID or Server/Data Center username\n' +
      '  --priority <PRIORITY>   Priority level\n' +
      '  --due <YYYY-MM-DD>      Due date\n\n' +
      'Example:\n' +
      '  jira issue create --project TEST --type Bug --summary "Login fails"'
    );
  }

  const dueDate = options.due !== undefined ? parseDueDate(options.due) : undefined;

  let description = '';
  if (options.description && options.descriptionFile) {
    throw new Error('Cannot use both --description and --description-file. Please use only one.');
  }

  if (options.descriptionFile) {
    description = readDescriptionFile(options.descriptionFile);
  } else if (options.description) {
    description = options.description;
  }

  const issueData = {
    fields: {
      project: { key: options.project },
      issuetype: { name: options.type },
      summary: options.summary,
      description: description
    }
  };

  if (options.assignee) {
    issueData.fields.assignee = await client.assigneeField(options.assignee);
  }

  if (options.priority) {
    issueData.fields.priority = { name: options.priority };
  }

  if (dueDate) {
    issueData.fields.duedate = dueDate;
  }

  const spinner = io.spinner('Creating issue...');
  const result = await client.createIssue(issueData);
  spinner.stop();

  io.success(`Issue created: ${result.key}`);
  io.out(`URL: ${config.get('server')}/browse/${result.key}`);
}

async function updateIssue(client, io, issueKey, options = {}) {
  if (!options.summary && !options.description && !options.descriptionFile &&
      !options.assignee && !options.priority &&
      options.due === undefined && !options.clearDue) {
    throw new Error(
      'At least one field must be specified for update.\n\n' +
      'Usage: jira issue edit <KEY> [options]\n\n' +
      'Available options:\n' +
      '  --summary <TEXT>          New summary\n' +
      '  --description <TEXT>      New description\n' +
      '  --description-file <PATH> Read description from file\n' +
      '  --assignee <USER>         Cloud account ID or Server/Data Center username\n' +
      '  --priority <PRIORITY>     New priority\n' +
      '  --due <YYYY-MM-DD>        New due date\n' +
      '  --clear-due               Remove the due date\n\n' +
      'Example:\n' +
      '  jira issue edit PROJ-123 --summary "Updated summary"\n' +
      '  jira issue edit PROJ-123 --description-file ./updated-spec.md\n' +
      '  jira issue edit PROJ-123 --due 2026-12-31'
    );
  }

  if (options.due !== undefined && options.clearDue) {
    throw new Error('Cannot use both --due and --clear-due. Please use only one.');
  }
  const dueDate = options.due !== undefined ? parseDueDate(options.due) : undefined;

  const spinner = io.spinner(`Loading issue ${issueKey}...`);
  const issue = await client.getIssue(issueKey);
  spinner.stop();

  io.out(chalk.bold(`\nUpdating issue: ${issue.key}`));
  io.out(`Current summary: ${issue.fields.summary}\n`);

  const updateData = { fields: {} };
  let hasChanges = false;

  if (options.summary && options.summary !== issue.fields.summary) {
    updateData.fields.summary = options.summary;
    hasChanges = true;
  }

  if (options.description && options.descriptionFile) {
    throw new Error('Cannot use both --description and --description-file. Please use only one.');
  }

  if (options.descriptionFile) {
    const description = readDescriptionFile(options.descriptionFile);
    if (description !== (issue.fields.description || '')) {
      updateData.fields.description = description;
      hasChanges = true;
    }
  } else if (options.description && options.description !== (issue.fields.description || '')) {
    updateData.fields.description = options.description;
    hasChanges = true;
  }

  if (options.assignee) {
    updateData.fields.assignee = await client.assigneeField(options.assignee);
    hasChanges = true;
  }

  if (options.priority) {
    updateData.fields.priority = { name: options.priority };
    hasChanges = true;
  }

  if (dueDate) {
    updateData.fields.duedate = dueDate;
    hasChanges = true;
  } else if (options.clearDue) {
    updateData.fields.duedate = null;
    hasChanges = true;
  }

  if (!hasChanges) {
    io.info('No changes made');
    return;
  }

  const updateSpinner = io.spinner('Updating issue...');
  await client.updateIssue(issueKey, updateData);
  updateSpinner.stop();

  io.success(`Issue ${issueKey} updated successfully`);
}

async function deleteIssue(client, io, issueKey, options = {}) {
  const spinner = io.spinner(`Loading issue ${issueKey}...`);
  const issue = await client.getIssue(issueKey);
  spinner.stop();

  io.out(chalk.bold.red('\nWARNING: You are about to delete this issue:'));
  io.out(`  Key: ${chalk.cyan(issue.key)}`);
  io.out(`  Summary: ${issue.fields.summary}`);
  io.out(`  Type: ${issue.fields.issuetype.name}\n`);

  if (!options.force) {
    throw new Error(
      'Deletion requires --force flag to confirm.\n' +
      `Use: jira issue delete ${issueKey} --force`
    );
  }

  const deleteSpinner = io.spinner('Deleting issue...');
  await client.deleteIssue(issueKey);
  deleteSpinner.stop();

  io.success(`Issue ${issueKey} deleted successfully`);
}

function register(command, factory) {
  command
    .command('list')
    .description('list issues with advanced filtering\n\n' +
      'Examples:\n' +
      '  $ jira issue list                              # List recent issues\n' +
      '  $ jira issue list --assignee=currentUser      # Your assigned issues\n' +
      '  $ jira issue list --status=Open --limit=50    # Open issues (max 50)\n' +
      '  $ jira issue list --project=TEST --type=Bug   # Bugs in TEST project\n' +
      '  $ jira issue list --next-page-token <token>   # Next page (Jira Cloud)\n' +
      '  $ jira issue list --start-at=20               # Next page (Server/Data Center)')
    .alias('ls')
    .option('--project <project>', 'filter by project key')
    .option('--assignee <assignee>', 'filter by Cloud account ID or Server/Data Center username (use "currentUser" for yourself)')
    .option('--status <status>', 'filter by status (e.g., Open, In Progress)')
    .option('--type <type>', 'filter by issue type (e.g., Bug, Story)')
    .option('--reporter <reporter>', 'filter by reporter (use "currentUser" for yourself)')
    .option('--priority <priority>', 'filter by priority (e.g., High, Medium)')
    .option('--created <date>', 'created since date (e.g., -7d, 2023-01-01)')
    .option('--updated <date>', 'updated since date (e.g., -7d, 2023-01-01)')
    .option('--limit <limit>', 'limit number of results (default: 20)', '20')
    .option('--jql <query>', 'custom JQL expression, AND-composed with other filters')
    .option('--next-page-token <token>', 'Jira Cloud: fetch the next page using the token printed by the previous page (same filters)')
    .option('--start-at <offset>', 'Server/Data Center (v2 search): zero-based result offset for the next page')
    .action(async (options) => {
      const io = factory.getIOStreams();
      const client = await factory.getJiraClient();

      try {
        await listIssues(client, io, options);
      } catch (err) {
        io.error(`Failed to list issues: ${err.message}`);
        process.exit(1);
      }
    });

  command
    .command('view <key>')
    .description('view issue details\n\n' +
      'Examples:\n' +
      '  $ jira issue view PROJ-123                           # View in terminal\n' +
      '  $ jira issue view PROJ-123 --format markdown         # View as markdown\n' +
      '  $ jira issue view PROJ-123 --output ./issue.md       # Save to file\n' +
      '  $ jira issue view PROJ-123 --format markdown --output ./issue.md')
    .alias('show')
    .option('--format <format>', 'output format (terminal, markdown)', 'terminal')
    .option('--output <path>', 'save to file instead of displaying')
    .action(async (key, options) => {
      const io = factory.getIOStreams();
      const client = await factory.getJiraClient();

      try {
        await getIssue(client, io, key, options);
      } catch (err) {
        io.error(`Failed to get issue: ${err.message}`);
        process.exit(1);
      }
    });

  command
    .command('create')
    .description('create a new issue\n\n' +
      'Examples:\n' +
      '  $ jira issue create --project=TEST --type=Bug --summary="Login fails"\n' +
      '  $ jira issue create --project=TEST --type=Bug \\\n' +
      '                      --summary="Login fails on Safari"\n' +
      '  $ jira issue create --project=PROJ --type=Story \\\n' +
      '                      --summary="Add user profile page" \\\n' +
      '                      --description="Users need a profile page to manage settings" \\\n' +
      '                      --assignee="$ASSIGNEE" --priority=High\n' +
      '  $ jira issue create --project=PROJ --type=Story \\\n' +
      '                      --summary="Add feature" \\\n' +
      '                      --description-file=./feature-spec.md')
    .alias('new')
    .option('--project <project>', 'project key (e.g., TEST, PROJ)')
    .option('--type <type>', 'issue type (e.g., Bug, Story, Task)')
    .option('--summary <summary>', 'issue summary (required)')
    .option('--description <description>', 'issue description (optional)')
    .option('--description-file <path>', 'read description from file (optional)')
    .option('--assignee <assignee>', 'Cloud account ID or Server/Data Center username')
    .option('--priority <priority>', 'priority (e.g., High, Medium, Low)')
    .option('--due <date>', 'due date (YYYY-MM-DD)')
    .action(async (options) => {
      const io = factory.getIOStreams();
      const client = await factory.getJiraClient();

      try {
        await createIssue(client, io, factory, options);
      } catch (err) {
        io.error(`Failed to create issue: ${err.message}`);
        process.exit(1);
      }
    });

  command
    .command('edit <key>')
    .description('edit issue\n\n' +
      'Examples:\n' +
      '  $ jira issue edit PROJ-123 --summary="Updated summary"\n' +
      '  $ jira issue edit PROJ-123 --due=2026-12-31      # Set due date\n' +
      '  $ jira issue edit PROJ-123 --clear-due           # Remove due date')
    .alias('update')
    .option('--summary <summary>', 'new summary')
    .option('--description <description>', 'new description')
    .option('--description-file <path>', 'read description from file')
    .option('--assignee <assignee>', 'Cloud account ID or Server/Data Center username')
    .option('--priority <priority>', 'new priority')
    .option('--due <date>', 'new due date (YYYY-MM-DD)')
    .option('--clear-due', 'remove the due date')
    .action(async (key, options) => {
      const io = factory.getIOStreams();
      const client = await factory.getJiraClient();

      try {
        await updateIssue(client, io, key, options);
      } catch (err) {
        io.error(`Failed to update issue: ${err.message}`);
        process.exit(1);
      }
    });

  command
    .command('delete <key>')
    .description('delete issue')
    .alias('rm')
    .option('-f, --force', 'force delete without confirmation')
    .action(async (key, options) => {
      const io = factory.getIOStreams();
      const client = await factory.getJiraClient();

      try {
        await deleteIssue(client, io, key, options);
      } catch (err) {
        io.error(`Failed to delete issue: ${err.message}`);
        process.exit(1);
      }
    });
}

module.exports = {
  register,
  listIssues,
  getIssue,
  createIssue,
  updateIssue,
  deleteIssue
};
