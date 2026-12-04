const createIssueCommand = require('../../bin/commands/issue');

describe('IssueCommand', () => {
  let mockFactory;
  let mockIOStreams;
  let mockJiraClient;
  let mockAnalytics;
  let issueCommand;

  beforeEach(() => {
    const outFn = jest.fn();
    outFn.write = jest.fn();
    mockIOStreams = {
      out: outFn,
      println: jest.fn(),
      printError: jest.fn(),
      printSuccess: jest.fn(),
      success: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
      colorize: jest.fn(),
      spinner: jest.fn(() => ({
        start: jest.fn(),
        stop: jest.fn(),
        succeed: jest.fn(),
        fail: jest.fn()
      }))
    };

    mockJiraClient = {
      getIssue: jest.fn(),
      searchIssues: jest.fn(),
      createIssue: jest.fn(),
      updateIssue: jest.fn(),
      assignIssue: jest.fn(),
      addComment: jest.fn(),
      getComments: jest.fn(),
      updateComment: jest.fn(),
      deleteComment: jest.fn(),
      getTransitions: jest.fn(),
      transitionIssue: jest.fn(),
      getRemoteLinks: jest.fn(),
      getRemoteLink: jest.fn(),
      addRemoteLink: jest.fn(),
      updateRemoteLink: jest.fn(),
      deleteRemoteLink: jest.fn()
    };

    mockAnalytics = {
      track: jest.fn().mockResolvedValue()
    };

    mockFactory = {
      getIOStreams: jest.fn(() => mockIOStreams),
      getJiraClient: jest.fn().mockResolvedValue(mockJiraClient),
      getAnalytics: jest.fn(() => mockAnalytics)
    };

    issueCommand = createIssueCommand(mockFactory);
  });

  it.each(['create', 'edit'])('uses the deployment-specific assignee on %s', async action => {
    const accountId = 'abc:123';
    const field = { accountId };
    mockJiraClient.assigneeField = jest.fn().mockResolvedValue(field);
    mockFactory.getConfig = () => ({ get: () => 'https://test.atlassian.net' });
    mockJiraClient.createIssue.mockResolvedValue({ key: 'TEST-1' });
    mockJiraClient.getIssue.mockResolvedValue({ key: 'TEST-1', fields: { summary: 'Test' } });
    const args = action === 'create' ? ['--project', 'TEST', '--type', 'Task', '--summary', 'Test'] : ['TEST-1'];
    await issueCommand.parseAsync([action, ...args, '--assignee', accountId], { from: 'user' });
    expect(mockJiraClient.assigneeField).toHaveBeenCalledWith(accountId);
    const payload = expect.objectContaining({ fields: expect.objectContaining({ assignee: field }) });
    if (action === 'create') expect(mockJiraClient.createIssue).toHaveBeenCalledWith(payload);
    else expect(mockJiraClient.updateIssue).toHaveBeenCalledWith('TEST-1', payload);
  });

  describe('command structure', () => {
    it('should create issue command', () => {
      expect(issueCommand.name()).toBe('issue');
      expect(issueCommand.description()).toContain('Manage JIRA issues');
    });

    it('should have correct alias', () => {
      expect(issueCommand.aliases()).toContain('i');
    });

    it('should have subcommands', () => {
      const commands = issueCommand.commands;
      expect(commands.length).toBeGreaterThan(0);

      const listCommand = commands.find(cmd => cmd.name() === 'list');
      expect(listCommand).toBeDefined();

      const createCommand = commands.find(cmd => cmd.name() === 'create');
      expect(createCommand).toBeDefined();

      const viewCommand = commands.find(cmd => cmd.name() === 'view');
      expect(viewCommand).toBeDefined();

      const commentCommand = commands.find(cmd => cmd.name() === 'comment');
      expect(commentCommand).toBeDefined();
    });
  });

  describe('comment subcommand', () => {
    let commentCommand;

    beforeEach(() => {
      commentCommand = issueCommand.commands.find(cmd => cmd.name() === 'comment');
    });

    it('should exist with correct alias', () => {
      expect(commentCommand).toBeDefined();
      expect(commentCommand.aliases()).toContain('c');
    });

    it('should have add subcommand', () => {
      const addCommand = commentCommand.commands.find(cmd => cmd.name() === 'add');
      expect(addCommand).toBeDefined();
      expect(addCommand.description()).toContain('add a comment');
    });

    it('should have list subcommand', () => {
      const listCommand = commentCommand.commands.find(cmd => cmd.name() === 'list');
      expect(listCommand).toBeDefined();
      expect(listCommand.description()).toContain('list comments');
    });

    it('should have edit subcommand', () => {
      const editCommand = commentCommand.commands.find(cmd => cmd.name() === 'edit');
      expect(editCommand).toBeDefined();
      expect(editCommand.description()).toContain('edit an existing comment');
    });

    it('should have delete subcommand', () => {
      const deleteCommand = commentCommand.commands.find(cmd => cmd.name() === 'delete');
      expect(deleteCommand).toBeDefined();
      expect(deleteCommand.description()).toContain('delete a comment');
    });
  });

  describe('comment command execution', () => {
    let exitSpy;

    beforeEach(() => {
      exitSpy = jest.spyOn(process, 'exit').mockImplementation(() => {});
    });

    afterEach(() => {
      exitSpy.mockRestore();
    });

    it('keeps comment ID and text positions and passes --issue to edit', async () => {
      await issueCommand.parseAsync([
        'node', 'jira', 'comment', 'edit', '10000', 'Updated text', '--issue', 'PROJ-123'
      ]);
      expect(mockJiraClient.updateComment).toHaveBeenCalledWith('PROJ-123', '10000', 'Updated text');
      expect(exitSpy).not.toHaveBeenCalled();
    });

    it('supports editing from a file with --issue', async () => {
      const fs = require('fs');
      const os = require('os');
      const path = require('path');
      const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'jira-comment-'));
      const file = path.join(directory, 'comment.md');
      try {
        fs.writeFileSync(file, 'Updated from file\n');
        await issueCommand.parseAsync([
          'node', 'jira', 'comment', 'edit', '10000', '--issue', 'PROJ-123', '--file', file
        ]);
        expect(mockJiraClient.updateComment).toHaveBeenCalledWith('PROJ-123', '10000', 'Updated from file\n');
        expect(exitSpy).not.toHaveBeenCalled();
      } finally {
        fs.unlinkSync(file);
        fs.rmdirSync(directory);
      }
    });

    it('keeps the comment ID position and passes --issue to delete', async () => {
      await issueCommand.parseAsync([
        'node', 'jira', 'comment', 'delete', '10000', '--issue', 'PROJ-123', '--force'
      ]);
      expect(mockJiraClient.deleteComment).toHaveBeenCalledWith('PROJ-123', '10000');
      expect(exitSpy).not.toHaveBeenCalled();
    });

    it.each([
      ['edit', ['Updated text'], 'updateComment'],
      ['delete', ['--force'], 'deleteComment']
    ])('rejects %s without --issue before writing', async (command, args, method) => {
      await issueCommand.parseAsync(['node', 'jira', 'comment', command, '10000', ...args]);
      expect(mockJiraClient[method]).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(expect.stringContaining('Issue key is required'));
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('still requires --force to delete a scoped comment', async () => {
      await issueCommand.parseAsync([
        'node', 'jira', 'comment', 'delete', '10000', '--issue', 'PROJ-123'
      ]);
      expect(mockJiraClient.deleteComment).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(expect.stringContaining('--issue PROJ-123 --force'));
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('still rejects editing with both text and --file', async () => {
      await issueCommand.parseAsync([
        'node', 'jira', 'comment', 'edit', '10000', 'Updated text',
        '--issue', 'PROJ-123', '--file', './comment.md'
      ]);
      expect(mockJiraClient.updateComment).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(expect.stringContaining('Cannot use both'));
      expect(exitSpy).toHaveBeenCalledWith(1);
    });
  });

  describe('remote-link subcommand', () => {
    let remoteLinkCommand;

    beforeEach(() => {
      remoteLinkCommand = issueCommand.commands.find(cmd => cmd.name() === 'remote-link');
    });

    it('should exist with correct alias', () => {
      expect(remoteLinkCommand).toBeDefined();
      expect(remoteLinkCommand.aliases()).toContain('rl');
    });

    it('should have list subcommand', () => {
      const listCommand = remoteLinkCommand.commands.find(cmd => cmd.name() === 'list');
      expect(listCommand).toBeDefined();
      expect(listCommand.description()).toContain('list remote links');

      const formatOption = listCommand.options.find(opt => opt.long === '--format');
      expect(formatOption).toBeDefined();
      expect(formatOption.defaultValue).toBe('table');

      const globalIdOption = listCommand.options.find(opt => opt.long === '--global-id');
      expect(globalIdOption).toBeDefined();
    });

    it('should have add subcommand with url and title options', () => {
      const addCommand = remoteLinkCommand.commands.find(cmd => cmd.name() === 'add');
      expect(addCommand).toBeDefined();
      expect(addCommand.description()).toContain('add a remote link');

      const urlOption = addCommand.options.find(opt => opt.long === '--url');
      expect(urlOption).toBeDefined();

      const titleOption = addCommand.options.find(opt => opt.long === '--title');
      expect(titleOption).toBeDefined();

      const globalIdOption = addCommand.options.find(opt => opt.long === '--global-id');
      expect(globalIdOption).toBeDefined();

      const relationshipOption = addCommand.options.find(opt => opt.long === '--relationship');
      expect(relationshipOption).toBeDefined();
    });

    it('should have update subcommand', () => {
      const updateCommand = remoteLinkCommand.commands.find(cmd => cmd.name() === 'update');
      expect(updateCommand).toBeDefined();
      expect(updateCommand.description()).toContain('update an existing remote link');
    });

    it('should have delete subcommand with force option', () => {
      const deleteCommand = remoteLinkCommand.commands.find(cmd => cmd.name() === 'delete');
      expect(deleteCommand).toBeDefined();
      expect(deleteCommand.description()).toContain('delete a remote link');

      const forceOption = deleteCommand.options.find(opt => opt.long === '--force');
      expect(forceOption).toBeDefined();
    });
  });

  describe('remote-link command execution', () => {
    let exitSpy;

    beforeEach(() => {
      exitSpy = jest.spyOn(process, 'exit').mockImplementation(() => {});
    });

    afterEach(() => {
      exitSpy.mockRestore();
    });

    it('should call getRemoteLinks on list', async () => {
      mockJiraClient.getRemoteLinks.mockResolvedValue([]);

      await issueCommand.parseAsync(['node', 'jira', 'remote-link', 'list', 'PROJ-123']);

      expect(mockJiraClient.getRemoteLinks).toHaveBeenCalledWith('PROJ-123', { globalId: undefined });
    });

    it('should pass globalId filter to getRemoteLinks', async () => {
      mockJiraClient.getRemoteLinks.mockResolvedValue([]);

      await issueCommand.parseAsync([
        'node', 'jira', 'remote-link', 'list', 'PROJ-123',
        '--global-id', 'https://example.com/resource'
      ]);

      expect(mockJiraClient.getRemoteLinks).toHaveBeenCalledWith('PROJ-123', {
        globalId: 'https://example.com/resource'
      });
    });

    it('should require --url and --title for add', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'remote-link', 'add', 'PROJ-123']);

      expect(mockJiraClient.addRemoteLink).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(
        expect.stringContaining('Missing required options')
      );
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('should build correct payload for add with required options', async () => {
      mockJiraClient.addRemoteLink.mockResolvedValue({ id: 10001 });

      await issueCommand.parseAsync([
        'node', 'jira', 'remote-link', 'add', 'PROJ-123',
        '--url', 'https://github.com/org/repo/pull/42',
        '--title', 'org/repo#42'
      ]);

      expect(mockJiraClient.addRemoteLink).toHaveBeenCalledWith('PROJ-123', {
        object: {
          url: 'https://github.com/org/repo/pull/42',
          title: 'org/repo#42'
        }
      });
    });

    it('should include globalId, relationship, summary, and icon in add payload', async () => {
      mockJiraClient.addRemoteLink.mockResolvedValue({ id: 10001 });

      await issueCommand.parseAsync([
        'node', 'jira', 'remote-link', 'add', 'PROJ-123',
        '--url', 'https://example.com/resource',
        '--title', 'Example resource',
        '--global-id', 'https://example.com/resource',
        '--relationship', 'relates to',
        '--summary', 'A resource summary',
        '--icon-url', 'https://example.com/icon.png',
        '--icon-title', 'Example icon'
      ]);

      expect(mockJiraClient.addRemoteLink).toHaveBeenCalledWith('PROJ-123', {
        globalId: 'https://example.com/resource',
        relationship: 'relates to',
        object: {
          url: 'https://example.com/resource',
          title: 'Example resource',
          summary: 'A resource summary',
          icon: {
            url16x16: 'https://example.com/icon.png',
            title: 'Example icon'
          }
        }
      });
    });

    it('should require at least one field on update', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'remote-link', 'update', 'PROJ-123', '10001']);

      expect(mockJiraClient.getRemoteLink).not.toHaveBeenCalled();
      expect(mockJiraClient.updateRemoteLink).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(
        expect.stringContaining('At least one field must be specified')
      );
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('should fetch existing link and merge before PUT (preserves unchanged fields)', async () => {
      mockJiraClient.getRemoteLink.mockResolvedValue({
        id: 10001,
        self: 'https://test.atlassian.net/rest/api/3/issue/PROJ-123/remotelink/10001',
        globalId: 'https://example.com/resource',
        application: { type: 'com.acme.tracker', name: 'Acme' },
        relationship: 'relates to',
        object: {
          url: 'https://example.com/resource',
          title: 'Old title',
          summary: 'Unchanged summary',
          icon: { url16x16: 'https://example.com/icon.png', title: 'icon' }
        }
      });
      mockJiraClient.updateRemoteLink.mockResolvedValue({});

      await issueCommand.parseAsync([
        'node', 'jira', 'remote-link', 'update', 'PROJ-123', '10001',
        '--title', 'Updated title'
      ]);

      expect(mockJiraClient.getRemoteLink).toHaveBeenCalledWith('PROJ-123', '10001');
      expect(mockJiraClient.updateRemoteLink).toHaveBeenCalledWith('PROJ-123', '10001', {
        globalId: 'https://example.com/resource',
        application: { type: 'com.acme.tracker', name: 'Acme' },
        relationship: 'relates to',
        object: {
          url: 'https://example.com/resource',
          title: 'Updated title',
          summary: 'Unchanged summary',
          icon: { url16x16: 'https://example.com/icon.png', title: 'icon' }
        }
      });
    });

    it('should overlay multiple fields without dropping existing ones', async () => {
      mockJiraClient.getRemoteLink.mockResolvedValue({
        id: 10001,
        self: 'https://...',
        object: {
          url: 'https://old.example.com',
          title: 'Old title'
        }
      });
      mockJiraClient.updateRemoteLink.mockResolvedValue({});

      await issueCommand.parseAsync([
        'node', 'jira', 'remote-link', 'update', 'PROJ-123', '10001',
        '--url', 'https://new.example.com',
        '--summary', 'New summary',
        '--icon-url', 'https://example.com/new-icon.png'
      ]);

      expect(mockJiraClient.updateRemoteLink).toHaveBeenCalledWith('PROJ-123', '10001', {
        object: {
          url: 'https://new.example.com',
          title: 'Old title',
          summary: 'New summary',
          icon: { url16x16: 'https://example.com/new-icon.png' }
        }
      });
    });

    it('should require --force on delete', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'remote-link', 'delete', 'PROJ-123', '10001']);

      expect(mockJiraClient.deleteRemoteLink).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(
        expect.stringContaining('--force flag to confirm')
      );
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('should call deleteRemoteLink when --force is provided', async () => {
      mockJiraClient.deleteRemoteLink.mockResolvedValue(true);

      await issueCommand.parseAsync([
        'node', 'jira', 'remote-link', 'delete', 'PROJ-123', '10001', '--force'
      ]);

      expect(mockJiraClient.deleteRemoteLink).toHaveBeenCalledWith('PROJ-123', '10001');
    });
  });

  describe('transition commands', () => {
    let exitSpy;
    const transitions = [
      { id: '11', name: 'To Do', to: { name: 'To Do', statusCategory: { name: 'To Do' } } },
      { id: '21', name: 'Start Progress', to: { name: 'In Progress', statusCategory: { name: 'In Progress' } } },
      { id: '31', name: 'Done', to: { name: 'Done', statusCategory: { name: 'Done' } } }
    ];

    beforeEach(() => {
      exitSpy = jest.spyOn(process, 'exit').mockImplementation(() => {});
    });

    afterEach(() => {
      exitSpy.mockRestore();
    });

    it('should register transitions and transition subcommands', () => {
      const names = issueCommand.commands.map(cmd => cmd.name());
      expect(names).toEqual(expect.arrayContaining(['transitions', 'transition']));
    });

    it('should list available transitions as a table', async () => {
      mockJiraClient.getTransitions.mockResolvedValue(transitions);

      await issueCommand.parseAsync(['node', 'jira', 'transitions', 'PROJ-123']);

      expect(mockJiraClient.getTransitions).toHaveBeenCalledWith('PROJ-123');
      const output = mockIOStreams.out.mock.calls.map(call => call[0]).join('\n');
      expect(output).toContain('Start Progress');
      expect(output).toContain('In Progress');
      expect(exitSpy).not.toHaveBeenCalled();
    });

    it('should list transitions as JSON', async () => {
      mockJiraClient.getTransitions.mockResolvedValue(transitions);

      await issueCommand.parseAsync(['node', 'jira', 'transitions', 'PROJ-123', '--format', 'json']);

      expect(mockIOStreams.out).toHaveBeenCalledTimes(1);
      expect(JSON.parse(mockIOStreams.out.mock.calls[0][0])).toEqual(transitions);
    });

    it('should report when no transitions are available', async () => {
      mockJiraClient.getTransitions.mockResolvedValue([]);

      await issueCommand.parseAsync(['node', 'jira', 'transitions', 'PROJ-123']);

      expect(mockIOStreams.info).toHaveBeenCalledWith(expect.stringContaining('No transitions'));
    });

    it('should reject an unknown output format', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'transitions', 'PROJ-123', '--format', 'xml']);

      expect(mockJiraClient.getTransitions).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(expect.stringContaining('Invalid format'));
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('should transition by destination status, case-insensitively', async () => {
      mockJiraClient.getTransitions.mockResolvedValue(transitions);
      mockJiraClient.transitionIssue.mockResolvedValue(true);

      await issueCommand.parseAsync(['node', 'jira', 'transition', 'PROJ-123', '--to', 'in progress']);

      expect(mockJiraClient.transitionIssue).toHaveBeenCalledWith('PROJ-123', '21');
      expect(mockIOStreams.success).toHaveBeenCalledWith(expect.stringContaining('PROJ-123 moved to In Progress'));
    });

    it('should fall back to matching the transition name', async () => {
      mockJiraClient.getTransitions.mockResolvedValue(transitions);

      await issueCommand.parseAsync(['node', 'jira', 'transition', 'PROJ-123', '--to', 'Start Progress']);

      expect(mockJiraClient.transitionIssue).toHaveBeenCalledWith('PROJ-123', '21');
    });

    it('should transition by id', async () => {
      mockJiraClient.getTransitions.mockResolvedValue(transitions);

      await issueCommand.parseAsync(['node', 'jira', 'transition', 'PROJ-123', '--id', '31']);

      expect(mockJiraClient.transitionIssue).toHaveBeenCalledWith('PROJ-123', '31');
    });

    it('should fail clearly when the id is not available', async () => {
      mockJiraClient.getTransitions.mockResolvedValue(transitions);

      await issueCommand.parseAsync(['node', 'jira', 'transition', 'PROJ-123', '--id', '99']);

      expect(mockJiraClient.transitionIssue).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(expect.stringContaining('Transition id "99" is not available'));
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('should fail and list options when the status is unavailable', async () => {
      mockJiraClient.getTransitions.mockResolvedValue(transitions);

      await issueCommand.parseAsync(['node', 'jira', 'transition', 'PROJ-123', '--to', 'Blocked']);

      expect(mockJiraClient.transitionIssue).not.toHaveBeenCalled();
      const message = mockIOStreams.error.mock.calls[0][0];
      expect(message).toContain('No available transition moves PROJ-123 to "Blocked"');
      expect(message).toContain('21: Start Progress -> In Progress');
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('should refuse an ambiguous destination status and suggest --id', async () => {
      mockJiraClient.getTransitions.mockResolvedValue([
        { id: '41', name: 'Resolve', to: { name: 'Done' } },
        { id: '51', name: 'Close', to: { name: 'Done' } }
      ]);

      await issueCommand.parseAsync(['node', 'jira', 'transition', 'PROJ-123', '--to', 'Done']);

      expect(mockJiraClient.transitionIssue).not.toHaveBeenCalled();
      const message = mockIOStreams.error.mock.calls[0][0];
      expect(message).toContain('ambiguous');
      expect(message).toContain('41: Resolve -> Done');
      expect(message).toContain('51: Close -> Done');
      expect(message).toContain('--id');
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('should require either --to or --id', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'transition', 'PROJ-123']);

      expect(mockJiraClient.getTransitions).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(expect.stringContaining('Missing target'));
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('should reject --to and --id together', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'transition', 'PROJ-123', '--to', 'Done', '--id', '31']);

      expect(mockJiraClient.getTransitions).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(expect.stringContaining('either --to or --id'));
      expect(exitSpy).toHaveBeenCalledWith(1);
    });
  });

  describe('due date options', () => {
    let exitSpy;

    beforeEach(() => {
      exitSpy = jest.spyOn(process, 'exit').mockImplementation(() => {});
      mockJiraClient.getIssue.mockResolvedValue({
        key: 'PROJ-123',
        fields: { summary: 'Existing summary', description: '', duedate: '2026-12-01' }
      });
      mockJiraClient.updateIssue.mockResolvedValue();
      mockJiraClient.createIssue.mockResolvedValue({ key: 'PROJ-124' });
      mockFactory.getConfig = jest.fn(() => ({ get: jest.fn(() => 'https://jira.example.com') }));
    });

    afterEach(() => {
      exitSpy.mockRestore();
    });

    it('sets the due date on edit with --due', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'edit', 'PROJ-123', '--due', '2026-12-31']);

      expect(mockJiraClient.updateIssue).toHaveBeenCalledWith('PROJ-123', {
        fields: { duedate: '2026-12-31' }
      });
      expect(mockIOStreams.success).toHaveBeenCalledWith('Issue PROJ-123 updated successfully');
    });

    it('clears the due date on edit with --clear-due', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'edit', 'PROJ-123', '--clear-due']);

      expect(mockJiraClient.updateIssue).toHaveBeenCalledWith('PROJ-123', {
        fields: { duedate: null }
      });
    });

    it('combines --due with other fields', async () => {
      await issueCommand.parseAsync([
        'node', 'jira', 'edit', 'PROJ-123', '--priority', 'High', '--due', '2027-01-15'
      ]);

      expect(mockJiraClient.updateIssue).toHaveBeenCalledWith('PROJ-123', {
        fields: { priority: { name: 'High' }, duedate: '2027-01-15' }
      });
    });

    it.each([
      ['wrong format', '31-12-2026'],
      ['missing zero padding', '2026-1-5'],
      ['impossible date', '2026-02-30'],
      ['free text', 'tomorrow']
    ])('rejects an invalid --due value (%s)', async (_label, value) => {
      await issueCommand.parseAsync(['node', 'jira', 'edit', 'PROJ-123', '--due', value]);

      expect(mockJiraClient.updateIssue).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(
        expect.stringContaining('Invalid --due value')
      );
      expect(exitSpy).toHaveBeenCalledWith(1);
    });

    it('accepts a four-digit year below 100 for --due', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'edit', 'PROJ-123', '--due', '0099-12-31']);

      expect(mockJiraClient.updateIssue).toHaveBeenCalledWith('PROJ-123', {
        fields: { duedate: '0099-12-31' }
      });
    });

    it('rejects --due together with --clear-due', async () => {
      await issueCommand.parseAsync([
        'node', 'jira', 'edit', 'PROJ-123', '--due', '2026-12-31', '--clear-due'
      ]);

      expect(mockJiraClient.getIssue).not.toHaveBeenCalled();
      expect(mockJiraClient.updateIssue).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(
        expect.stringContaining('Cannot use both --due and --clear-due')
      );
    });

    it('still requires at least one field on edit', async () => {
      await issueCommand.parseAsync(['node', 'jira', 'edit', 'PROJ-123']);

      expect(mockJiraClient.updateIssue).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(
        expect.stringContaining('At least one field must be specified')
      );
    });

    it('sets the due date on create with --due', async () => {
      await issueCommand.parseAsync([
        'node', 'jira', 'create', '--project', 'PROJ', '--type', 'Task',
        '--summary', 'New task', '--due', '2026-12-31'
      ]);

      expect(mockJiraClient.createIssue).toHaveBeenCalledWith({
        fields: expect.objectContaining({ duedate: '2026-12-31' })
      });
    });

    it('rejects an invalid --due value on create', async () => {
      await issueCommand.parseAsync([
        'node', 'jira', 'create', '--project', 'PROJ', '--type', 'Task',
        '--summary', 'New task', '--due', '2026/12/31'
      ]);

      expect(mockJiraClient.createIssue).not.toHaveBeenCalled();
      expect(mockIOStreams.error).toHaveBeenCalledWith(
        expect.stringContaining('Invalid --due value')
      );
    });
  });

  describe('list subcommand options', () => {
    let listCommand;

    beforeEach(() => {
      listCommand = issueCommand.commands.find(cmd => cmd.name() === 'list');
    });

    it('should have filter options', () => {
      const projectOption = listCommand.options.find(opt => opt.long === '--project');
      expect(projectOption).toBeDefined();

      const assigneeOption = listCommand.options.find(opt => opt.long === '--assignee');
      expect(assigneeOption).toBeDefined();

      const statusOption = listCommand.options.find(opt => opt.long === '--status');
      expect(statusOption).toBeDefined();
    });

    it('should have limit option with default value', () => {
      const limitOption = listCommand.options.find(opt => opt.long === '--limit');
      expect(limitOption).toBeDefined();
      expect(limitOption.defaultValue).toBe('20');
    });
  });
});
