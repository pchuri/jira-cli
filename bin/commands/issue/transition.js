const chalk = require('chalk');
const { createTransitionsTable } = require('../../../lib/utils');

const OUTPUT_FORMATS = ['table', 'json'];

function validateFormat(format) {
  if (!OUTPUT_FORMATS.includes(format)) {
    throw new Error(`Invalid format: ${format}. Use one of: ${OUTPUT_FORMATS.join(', ')}`);
  }
}

function describeTransition(transition) {
  const target = transition.to && transition.to.name ? ` -> ${transition.to.name}` : '';
  return `${transition.id}: ${transition.name}${target}`;
}

function describeAvailable(transitions) {
  if (transitions.length === 0) return 'No transitions are currently available for this issue.';
  return 'Available transitions:\n' + transitions.map(t => `  ${describeTransition(t)}`).join('\n');
}

function sameName(a, b) {
  return typeof a === 'string' && typeof b === 'string' &&
    a.trim().toLowerCase() === b.trim().toLowerCase();
}

// --to names the destination status; the transition's own name (e.g.
// "Start Progress") is accepted as a fallback because many workflows label
// transitions differently from their target status.
function resolveTransition(issueKey, transitions, options) {
  if (options.id !== undefined) {
    const match = transitions.find(t => String(t.id) === String(options.id));
    if (!match) {
      throw new Error(
        `Transition id "${options.id}" is not available for ${issueKey}.\n\n` +
        describeAvailable(transitions)
      );
    }
    return match;
  }

  const byStatus = transitions.filter(t => sameName(t.to && t.to.name, options.to));
  const candidates = byStatus.length > 0
    ? byStatus
    : transitions.filter(t => sameName(t.name, options.to));

  if (candidates.length === 0) {
    throw new Error(
      `No available transition moves ${issueKey} to "${options.to}".\n\n` +
      describeAvailable(transitions)
    );
  }

  if (candidates.length > 1) {
    throw new Error(
      `"${options.to}" is ambiguous for ${issueKey}: ${candidates.length} transitions match.\n` +
      'Pick one with --id:\n' +
      candidates.map(t => `  ${describeTransition(t)}`).join('\n') + '\n\n' +
      `Example: jira issue transition ${issueKey} --id ${candidates[0].id}`
    );
  }

  return candidates[0];
}

async function listTransitions(client, io, issueKey, options = {}) {
  const format = options.format || 'table';
  validateFormat(format);

  const spinner = io.spinner(`Fetching transitions for ${issueKey}...`);
  let transitions;
  try {
    transitions = await client.getTransitions(issueKey);
  } finally {
    spinner.stop();
  }

  if (format === 'json') {
    io.out(JSON.stringify(transitions, null, 2));
    return;
  }

  if (transitions.length === 0) {
    io.info(`No transitions are currently available for ${issueKey}`);
    return;
  }

  io.out(chalk.bold(`\nAvailable transitions for ${issueKey} (${transitions.length} total):\n`));
  io.out(createTransitionsTable(transitions).toString());
}

async function transitionIssue(client, io, issueKey, options = {}) {
  const hasTo = typeof options.to === 'string' && options.to.trim() !== '';
  const hasId = options.id !== undefined;

  if (hasTo === hasId) {
    throw new Error(
      (hasTo ? 'Use either --to or --id, not both.\n\n' : 'Missing target for the transition.\n\n') +
      'Usage: jira issue transition <KEY> (--to <STATUS> | --id <TRANSITION-ID>)\n\n' +
      'Options:\n' +
      '  --to <status>     Destination status (or transition name), case-insensitive\n' +
      '  --id <id>         Transition id as shown by "jira issue transitions <KEY>"\n\n' +
      'Examples:\n' +
      '  jira issue transition PROJ-123 --to "In Progress"\n' +
      '  jira issue transition PROJ-123 --id 21'
    );
  }

  const fetchSpinner = io.spinner(`Fetching transitions for ${issueKey}...`);
  let transitions;
  try {
    transitions = await client.getTransitions(issueKey);
  } finally {
    fetchSpinner.stop();
  }

  const transition = resolveTransition(issueKey, transitions, options);
  const targetName = (transition.to && transition.to.name) || transition.name;

  const spinner = io.spinner(`Moving ${issueKey} to ${targetName}...`);
  try {
    await client.transitionIssue(issueKey, transition.id);
  } finally {
    spinner.stop();
  }

  io.success(`${issueKey} moved to ${targetName} (transition "${transition.name}", id ${transition.id})`);
}

function register(parent, factory) {
  parent
    .command('transitions <key>')
    .description('list workflow transitions currently available for an issue\n\n' +
      'Examples:\n' +
      '  $ jira issue transitions PROJ-123\n' +
      '  $ jira issue transitions PROJ-123 --format json')
    .option('--format <format>', 'output format (table, json)', 'table')
    .action(async (key, options) => {
      const io = factory.getIOStreams();
      const client = await factory.getJiraClient();

      try {
        await listTransitions(client, io, key, options);
      } catch (err) {
        io.error(`Failed to list transitions: ${err.message}`);
        process.exit(1);
      }
    });

  parent
    .command('transition <key>')
    .description('move an issue through its workflow\n\n' +
      'Examples:\n' +
      '  $ jira issue transition PROJ-123 --to "In Progress"\n' +
      '  $ jira issue transition PROJ-123 --id 21')
    .option('--to <status>', 'destination status (or transition name), case-insensitive')
    .option('--id <id>', 'transition id (see "jira issue transitions <key>")')
    .action(async (key, options) => {
      const io = factory.getIOStreams();
      const client = await factory.getJiraClient();

      try {
        await transitionIssue(client, io, key, options);
      } catch (err) {
        io.error(`Failed to transition issue: ${err.message}`);
        process.exit(1);
      }
    });
}

module.exports = {
  register,
  listTransitions,
  transitionIssue,
  resolveTransition
};
