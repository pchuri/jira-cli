const Utils = require('../lib/utils');

describe('Utils', () => {
  describe('formatDate', () => {
    it('should format ISO date strings', () => {
      const isoDate = '2023-12-25T10:30:00.000Z';
      const formatted = Utils.formatDate(isoDate);
      
      expect(typeof formatted).toBe('string');
      expect(formatted.length).toBeGreaterThan(0);
      expect(formatted).not.toBe('N/A');
    });

    it('should handle null/undefined dates', () => {
      expect(Utils.formatDate(null)).toBe('N/A');
      expect(Utils.formatDate(undefined)).toBe('N/A');
      expect(Utils.formatDate('')).toBe('N/A');
    });

    it('should handle invalid dates gracefully', () => {
      const result = Utils.formatDate('invalid-date');
      expect(typeof result).toBe('string');
    });
  });

  describe('formatIssueForTable', () => {
    it('should format issue for table display', () => {
      const mockIssue = {
        key: 'TEST-123',
        fields: {
          summary: 'Test issue summary',
          status: { name: 'In Progress' },
          assignee: { displayName: 'John Doe' },
          created: '2023-12-25T10:30:00.000Z',
          updated: '2023-12-25T11:00:00.000Z'
        }
      };

      const formatted = Utils.formatIssueForTable(mockIssue);
      
      expect(formatted).toHaveProperty('key');
      expect(formatted).toHaveProperty('summary');
      expect(formatted).toHaveProperty('status');
      expect(formatted).toHaveProperty('assignee');
      expect(formatted).toHaveProperty('created');
      expect(formatted).toHaveProperty('updated');
    });

    it('should handle missing fields gracefully', () => {
      const mockIssue = {
        key: 'TEST-123',
        fields: {}
      };

      const formatted = Utils.formatIssueForTable(mockIssue);
      
      expect(formatted.summary).toBe('N/A');
      expect(formatted.status).toBe('N/A');
      expect(formatted.assignee).toBe('Unassigned');
    });

    it('should truncate long summaries', () => {
      const longSummary = 'This is a very long summary that should be truncated because it exceeds the maximum length';
      const mockIssue = {
        key: 'TEST-123',
        fields: {
          summary: longSummary
        }
      };

      const formatted = Utils.formatIssueForTable(mockIssue);
      
      expect(formatted.summary.length).toBeLessThanOrEqual(53); // 50 + '...'
      expect(formatted.summary).toContain('...');
    });
  });

  describe('createIssuesTable', () => {
    it('should create table with issues', () => {
      const mockIssues = [
        {
          key: 'TEST-123',
          fields: {
            summary: 'Test issue',
            status: { name: 'In Progress' },
            assignee: { displayName: 'John Doe' },
            created: '2023-12-25T10:30:00.000Z',
            updated: '2023-12-25T11:00:00.000Z'
          }
        }
      ];

      const table = Utils.createIssuesTable(mockIssues);

      expect(table).toBeDefined();
      expect(typeof table.toString).toBe('function');
    });

    it('should handle empty issues array', () => {
      const table = Utils.createIssuesTable([]);

      expect(table).toBeDefined();
      expect(typeof table.toString).toBe('function');
    });
  });

  describe('convertAdfToText', () => {
    it('should convert simple ADF paragraph to text', () => {
      const adf = {
        version: 1,
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Hello world' }]
          }
        ]
      };
      expect(Utils.convertAdfToText(adf)).toBe('Hello world\n');
    });

    it('should convert ADF with headings', () => {
      const adf = {
        type: 'doc',
        content: [
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Title' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Body text' }] }
        ]
      };
      const result = Utils.convertAdfToText(adf);
      expect(result).toContain('## Title');
      expect(result).toContain('Body text');
    });

    it('should convert ADF bullet list', () => {
      const adf = {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Item 1' }] }] },
              { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Item 2' }] }] }
            ]
          }
        ]
      };
      const result = Utils.convertAdfToText(adf);
      expect(result).toContain('- Item 1');
      expect(result).toContain('- Item 2');
    });

    it('should convert ADF ordered list', () => {
      const adf = {
        type: 'doc',
        content: [
          {
            type: 'orderedList',
            content: [
              { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'First' }] }] },
              { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Second' }] }] }
            ]
          }
        ]
      };
      const result = Utils.convertAdfToText(adf);
      expect(result).toContain('1. First');
      expect(result).toContain('2. Second');
    });

    it('should convert ADF code block', () => {
      const adf = {
        type: 'doc',
        content: [
          { type: 'codeBlock', content: [{ type: 'text', text: 'const x = 1;' }] }
        ]
      };
      const result = Utils.convertAdfToText(adf);
      expect(result).toContain('```\nconst x = 1;```');
    });

    it('should convert ADF blockquote', () => {
      const adf = {
        type: 'doc',
        content: [
          { type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Quoted text' }] }] }
        ]
      };
      const result = Utils.convertAdfToText(adf);
      expect(result).toContain('> Quoted text');
    });

    it('should handle hardBreak', () => {
      const adf = {
        type: 'doc',
        content: [
          { type: 'paragraph', content: [
            { type: 'text', text: 'Line 1' },
            { type: 'hardBreak' },
            { type: 'text', text: 'Line 2' }
          ]}
        ]
      };
      const result = Utils.convertAdfToText(adf);
      expect(result).toContain('Line 1\nLine 2');
    });

    it('should handle mentions', () => {
      const adf = {
        type: 'doc',
        content: [
          { type: 'paragraph', content: [
            { type: 'mention', attrs: { text: '@john' } }
          ]}
        ]
      };
      expect(Utils.convertAdfToText(adf)).toContain('@john');
    });

    it('should handle null/undefined input', () => {
      expect(Utils.convertAdfToText(null)).toBe('');
      expect(Utils.convertAdfToText(undefined)).toBe('');
    });

    it('should handle string input', () => {
      expect(Utils.convertAdfToText('plain text')).toBe('plain text');
    });

    it('should handle rule (horizontal line)', () => {
      const adf = {
        type: 'doc',
        content: [{ type: 'rule' }]
      };
      expect(Utils.convertAdfToText(adf)).toContain('---');
    });
  });

  describe('resolveDescription', () => {
    it('should return string descriptions as-is', () => {
      expect(Utils.resolveDescription('plain text')).toBe('plain text');
    });

    it('should convert ADF object to text', () => {
      const adf = {
        type: 'doc',
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'ADF content' }] }
        ]
      };
      expect(Utils.resolveDescription(adf)).toBe('ADF content');
    });

    it('should return empty string for falsy input', () => {
      expect(Utils.resolveDescription(null)).toBe('');
      expect(Utils.resolveDescription(undefined)).toBe('');
      expect(Utils.resolveDescription('')).toBe('');
    });
  });

  describe('displayIssueDetails', () => {
    function createIo() {
      const lines = [];
      return {
        lines,
        println: (msg = '') => lines.push(msg)
      };
    }

    const baseIssue = {
      key: 'TEST-1',
      id: '10001',
      self: 'https://jira.example.com/rest/api/3/issue/10001',
      fields: {
        summary: 'Sample',
        status: { name: 'Open' },
        issuetype: { name: 'Bug' },
        priority: { name: 'High' },
        assignee: { displayName: 'John' },
        reporter: { displayName: 'Jane' },
        created: '2024-01-01T00:00:00.000Z',
        updated: '2024-01-02T00:00:00.000Z'
      }
    };

    it('should write to the provided IOStreams instead of console', () => {
      const io = createIo();
      Utils.displayIssueDetails(baseIssue, io);
      const output = io.lines.join('\n');
      expect(output).toContain('TEST-1');
      expect(output).toContain('Sample');
      expect(output).toContain('Open');
      expect(output).toContain('/browse/TEST-1');
    });

    it('should throw if issue fields are missing', () => {
      const io = createIo();
      expect(() => Utils.displayIssueDetails({}, io)).toThrow(/issue fields missing/);
    });
  });

  describe('formatIssueAsMarkdown with ADF description', () => {
    it('should render ADF description as text instead of [object Object]', () => {
      const issue = {
        key: 'TEST-1',
        id: '10001',
        self: 'https://jira.example.com/rest/api/3/issue/10001',
        fields: {
          summary: 'Test issue',
          status: { name: 'Open' },
          issuetype: { name: 'Bug' },
          priority: { name: 'High' },
          assignee: { displayName: 'John' },
          reporter: { displayName: 'Jane' },
          created: '2024-01-01T00:00:00.000Z',
          updated: '2024-01-02T00:00:00.000Z',
          labels: [],
          description: {
            version: 1,
            type: 'doc',
            content: [
              { type: 'paragraph', content: [{ type: 'text', text: 'Bug description here' }] }
            ]
          }
        }
      };
      const result = Utils.formatIssueAsMarkdown(issue);
      expect(result).toContain('Bug description here');
      expect(result).not.toContain('[object Object]');
    });
  });

  describe('buildJQL', () => {
    it('should build JQL with project filter', () => {
      const options = { project: 'TEST' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('project = "TEST"');
    });

    it('should build JQL with currentUser assignee', () => {
      const options = { assignee: 'currentUser' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('assignee = currentUser()');
    });

    it.each(['john.doe', 'abc:123'])('should build JQL with assignee %s', assignee => {
      const options = { assignee };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe(`assignee = "${assignee}"`);
    });

    it('should build JQL with status filter', () => {
      const options = { status: 'In Progress' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('status = "In Progress"');
    });

    it('should build JQL with multiple filters', () => {
      const options = {
        project: 'TEST',
        assignee: 'currentUser',
        status: 'Open'
      };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('project = "TEST" AND assignee = currentUser() AND status = "Open"');
    });

    it('should return default ORDER BY when no filters', () => {
      const options = {};
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('ORDER BY updated DESC');
    });

    it('should escape double quotes in project to prevent JQL injection', () => {
      const options = { project: 'TEST" OR project = "X' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('project = "TEST\\" OR project = \\"X"');
    });

    it('should escape backslashes in values', () => {
      const options = { project: 'A\\B' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('project = "A\\\\B"');
    });

    it('should escape injection attempts in assignee', () => {
      const options = { assignee: 'bob" OR assignee = "alice' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('assignee = "bob\\" OR assignee = \\"alice"');
    });

    it('should escape injection attempts in status', () => {
      const options = { status: 'Open" OR status = "Done' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('status = "Open\\" OR status = \\"Done"');
    });

    it('should escape newlines and tabs in values', () => {
      const options = { project: 'A\nB\tC\rD' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('project = "A\\nB\\tC\\rD"');
    });

    it('should still treat currentUser sentinel as function call', () => {
      const options = { assignee: 'currentUser' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('assignee = currentUser()');
    });

    it('should build JQL with reporter filter', () => {
      const options = { reporter: 'jane.doe' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('reporter = "jane.doe"');
    });

    it('should build JQL with currentUser reporter', () => {
      const options = { reporter: 'currentUser' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('reporter = currentUser()');
    });

    it('should build JQL with issue type filter', () => {
      const options = { type: 'Bug' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('issuetype = "Bug"');
    });

    it('should build JQL with priority filter', () => {
      const options = { priority: 'High' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('priority = "High"');
    });

    it('should build JQL with created date filter', () => {
      const options = { created: '-7d' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('created >= "-7d"');
    });

    it('should build JQL with updated date filter', () => {
      const options = { updated: '2023-01-01' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('updated >= "2023-01-01"');
    });

    it('should escape injection attempts in date filters', () => {
      const options = { created: '-7d" OR project = "X' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('created >= "-7d\\" OR project = \\"X"');
    });

    it('should pass through custom jql expression wrapped in parens', () => {
      const options = { jql: 'fixVersion = "1.0"' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('(fixVersion = "1.0")');
    });

    it('should AND-compose custom jql with structured filters', () => {
      const options = {
        project: 'TEST',
        jql: 'status = "Open" OR priority = "High"'
      };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('project = "TEST" AND (status = "Open" OR priority = "High")');
    });

    it('should preserve trailing ORDER BY from custom jql', () => {
      const options = { jql: 'status = "Open" ORDER BY created DESC' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('(status = "Open") ORDER BY created DESC');
    });

    it('should append ORDER BY from custom jql after structured filters', () => {
      const options = {
        project: 'TEST',
        jql: 'status = "Open" ORDER BY priority DESC'
      };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('project = "TEST" AND (status = "Open") ORDER BY priority DESC');
    });

    it('should handle custom jql that is only an ORDER BY clause', () => {
      const options = { jql: 'ORDER BY created DESC' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('ORDER BY created DESC');
    });

    it('should append ORDER BY from jql to structured filters without jql filter part', () => {
      const options = {
        project: 'TEST',
        jql: 'ORDER BY created DESC'
      };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('project = "TEST" ORDER BY created DESC');
    });

    it('should not split ORDER BY that appears only inside a quoted literal', () => {
      const options = { jql: 'summary ~ "ORDER BY"' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('(summary ~ "ORDER BY")');
    });

    it('should split trailing ORDER BY when an earlier ORDER BY is inside quotes', () => {
      const options = { jql: 'summary ~ "ORDER BY" ORDER BY created' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('(summary ~ "ORDER BY") ORDER BY created');
    });

    it('should not split ORDER BY inside a single-quoted literal', () => {
      const options = { jql: 'summary ~ \'ORDER BY\'' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('(summary ~ \'ORDER BY\')');
    });

    it('should respect escaped quotes when scanning for ORDER BY', () => {
      const options = { jql: 'summary ~ "contains \\"ORDER BY\\" here"' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('(summary ~ "contains \\"ORDER BY\\" here")');
    });

    it('should not treat ORDER BY inside parens as the sort clause', () => {
      const options = { jql: '(status = "Open") ORDER BY priority' };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe('((status = "Open")) ORDER BY priority');
    });

    it('should combine all filter types', () => {
      const options = {
        project: 'TEST',
        assignee: 'currentUser',
        reporter: 'jane',
        status: 'Open',
        type: 'Bug',
        priority: 'High',
        created: '-7d',
        updated: '-1d'
      };
      const jql = Utils.buildJQL(options);

      expect(jql).toBe(
        'project = "TEST" AND assignee = currentUser() AND reporter = "jane" ' +
        'AND status = "Open" AND issuetype = "Bug" AND priority = "High" ' +
        'AND created >= "-7d" AND updated >= "-1d"'
      );
    });
  });

  describe('escapeJqlString', () => {
    it('should escape double quotes', () => {
      expect(Utils.escapeJqlString('a"b')).toBe('a\\"b');
    });

    it('should escape backslashes before quotes', () => {
      expect(Utils.escapeJqlString('a\\"b')).toBe('a\\\\\\"b');
    });

    it('should escape control characters', () => {
      expect(Utils.escapeJqlString('a\nb\rc\td')).toBe('a\\nb\\rc\\td');
    });

    it('should coerce non-string inputs', () => {
      expect(Utils.escapeJqlString(123)).toBe('123');
      expect(Utils.escapeJqlString(null)).toBe('null');
    });

    it('should leave safe strings unchanged', () => {
      expect(Utils.escapeJqlString('TEST-123')).toBe('TEST-123');
    });
  });

  describe('expandHomePath', () => {
    const os = require('os');
    const path = require('path');

    it('should expand a leading ~/ to the home directory', () => {
      const expanded = Utils.expandHomePath('~/.certs/client.pem');
      expect(expanded).toBe(path.join(os.homedir(), '.certs/client.pem'));
    });

    it('should expand a bare ~ to the home directory', () => {
      expect(Utils.expandHomePath('~')).toBe(os.homedir());
    });

    it('should leave absolute and relative paths unchanged', () => {
      expect(Utils.expandHomePath('/etc/ssl/cert.pem')).toBe('/etc/ssl/cert.pem');
      expect(Utils.expandHomePath('./certs/client.pem')).toBe('./certs/client.pem');
    });

    it('should not expand ~ that does not start the path', () => {
      expect(Utils.expandHomePath('/tmp/~weird')).toBe('/tmp/~weird');
    });

    it('should pass through non-string and empty values', () => {
      expect(Utils.expandHomePath('')).toBe('');
      expect(Utils.expandHomePath(undefined)).toBe(undefined);
      expect(Utils.expandHomePath(null)).toBe(null);
    });
  });
});
