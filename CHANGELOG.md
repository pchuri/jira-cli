## [3.2.1](https://github.com/pchuri/jira-cli/compare/v3.2.0...v3.2.1) (2026-12-05)


### Bug Fixes

* **issue:** use account IDs for Jira Cloud assignees ([9b9dd4b](https://github.com/pchuri/jira-cli/commit/9b9dd4b98e8a700bcf237181637ca60ce661a05b))

# [3.2.0](https://github.com/pchuri/jira-cli/compare/v3.1.0...v3.2.0) (2026-11-30)


### Features

* **issue:** add --due and --clear-due options ([#61](https://github.com/pchuri/jira-cli/issues/61)) ([a923aa9](https://github.com/pchuri/jira-cli/commit/a923aa9a09eb97a2d50caeb3158920760b8fa926))

# [3.1.0](https://github.com/pchuri/jira-cli/compare/v3.0.5...v3.1.0) (2026-11-30)


### Bug Fixes

* **deps:** bump follow-redirects to 1.16.3 for GHSA-mrwp-f3q8-3g9p ([bd3d3be](https://github.com/pchuri/jira-cli/commit/bd3d3beaf86eea35a4d87896a74e69cdc2be6a92))


### Features

* **issue:** add commands to list and execute workflow transitions ([ec5178e](https://github.com/pchuri/jira-cli/commit/ec5178ea392850fa3e4e1fd3eace345cdf87618d)), closes [#58](https://github.com/pchuri/jira-cli/issues/58)

## [3.0.5](https://github.com/pchuri/jira-cli/compare/v3.0.4...v3.0.5) (2026-11-30)


### Bug Fixes

* **deps:** bump follow-redirects to 1.16.3 for GHSA-mrwp-f3q8-3g9p ([56e88c3](https://github.com/pchuri/jira-cli/commit/56e88c38e2f726f20cbab6abaed0a21d52d39968))

## [3.0.4](https://github.com/pchuri/jira-cli/compare/v3.0.3...v3.0.4) (2026-10-18)


### Bug Fixes

* **deps:** remove unused and obsolete package overrides ([#56](https://github.com/pchuri/jira-cli/issues/56)) ([e3c701f](https://github.com/pchuri/jira-cli/commit/e3c701fd39cc0d496375f3bcb7bf0457b4330be7))

## [3.0.3](https://github.com/pchuri/jira-cli/compare/v3.0.2...v3.0.3) (2026-10-17)


### Bug Fixes

* prevent ambiguous write replay and preserve Jira pagination ([cb47c8f](https://github.com/pchuri/jira-cli/commit/cb47c8f440207a3698ee388527eb25ed1976f74f))

## [3.0.2](https://github.com/pchuri/jira-cli/compare/v3.0.1...v3.0.2) (2026-10-17)


### Bug Fixes

* **deps:** patch npm bundle CVE-2026-102277 ([#54](https://github.com/pchuri/jira-cli/issues/54)) ([83be00b](https://github.com/pchuri/jira-cli/commit/83be00b990b6250a01631a635b8575a988679b9b))

## [3.0.1](https://github.com/pchuri/jira-cli/compare/v3.0.0...v3.0.1) (2026-10-17)


### Bug Fixes

* **deps:** pin compatible security overrides for CVE-2026-44705 ([#53](https://github.com/pchuri/jira-cli/issues/53)) ([3d500ff](https://github.com/pchuri/jira-cli/commit/3d500ff7c064f2edba615bcbe53b9366419fda2c))

# [3.0.0](https://github.com/pchuri/jira-cli/compare/v2.12.1...v3.0.0) (2026-10-09)


### Bug Fixes

* honor Jira write response and payload contracts ([#52](https://github.com/pchuri/jira-cli/issues/52)) ([f3dc3e9](https://github.com/pchuri/jira-cli/commit/f3dc3e967d2b5f507fa20af6535423ef28653942))


### BREAKING CHANGES

* Comment edit and delete commands now require --issue <key>. API callers must use updateComment(issueKey, commentId, body) and deleteComment(issueKey, commentId).

## [2.12.1](https://github.com/pchuri/jira-cli/compare/v2.12.0...v2.12.1) (2026-10-07)


### Bug Fixes

* **deps:** bump npm override to 11.21.0 to patch bundled tar and glob CVEs ([0ee41cb](https://github.com/pchuri/jira-cli/commit/0ee41cbe59f889c662a794a1ac03cbeb6c01ac29))

# [2.12.0](https://github.com/pchuri/jira-cli/compare/v2.11.0...v2.12.0) (2026-09-23)


### Features

* support cookie-only authentication ([6529ffd](https://github.com/pchuri/jira-cli/commit/6529ffd8abdf878e60e32601e497afa8dda08062)), closes [#47](https://github.com/pchuri/jira-cli/issues/47)

# [2.11.0](https://github.com/pchuri/jira-cli/compare/v2.10.0...v2.11.0) (2026-09-23)


### Bug Fixes

* **tests:** pin XDG_CONFIG_HOME and APPDATA in config test setup ([#50](https://github.com/pchuri/jira-cli/issues/50)) ([86ed81e](https://github.com/pchuri/jira-cli/commit/86ed81eeb9f7ac23dcda59af74642771b269fee4))


### Features

* add multi-profile support for managing multiple Jira instances ([#46](https://github.com/pchuri/jira-cli/issues/46)) ([b8b1e65](https://github.com/pchuri/jira-cli/commit/b8b1e65dd25482931667292e69dbd2b0fd9e6d18))

# [2.10.0](https://github.com/pchuri/jira-cli/compare/v2.9.0...v2.10.0) (2026-09-23)


### Features

* support session cookie for SSO-gated on-prem Jira instances ([#45](https://github.com/pchuri/jira-cli/issues/45)) ([00abfd8](https://github.com/pchuri/jira-cli/commit/00abfd8dfe7d74564921e9c3e929a9966ec7f6e0))

# [2.9.0](https://github.com/pchuri/jira-cli/compare/v2.8.1...v2.9.0) (2026-09-23)


### Bug Fixes

* **deps:** bump axios to address high-severity advisories ([#48](https://github.com/pchuri/jira-cli/issues/48)) ([17c7275](https://github.com/pchuri/jira-cli/commit/17c72754a9e547bfb3ac3aa468fa84a2459e4644))


### Features

* add Claude Code marketplace plugin ([#44](https://github.com/pchuri/jira-cli/issues/44)) ([474f0d3](https://github.com/pchuri/jira-cli/commit/474f0d33c06b35e63269a8b86264a9f456c91e84)), closes [pchuri/confluence-cli#95](https://github.com/pchuri/confluence-cli/issues/95)

## [2.8.1](https://github.com/pchuri/jira-cli/compare/v2.8.0...v2.8.1) (2026-06-18)


### Bug Fixes

* **comment:** convert plain text to ADF for v3 and surface field errors ([#38](https://github.com/pchuri/jira-cli/issues/38)) ([70375dd](https://github.com/pchuri/jira-cli/commit/70375dd5dd21e3c25f90bc6095b9d64b9d93b0ed)), closes [#37](https://github.com/pchuri/jira-cli/issues/37)
* **deps:** bump form-data override to 4.0.6 to resolve CRLF advisory ([#39](https://github.com/pchuri/jira-cli/issues/39)) ([4bf04e8](https://github.com/pchuri/jira-cli/commit/4bf04e81954d6806b942a904fce3c78ad2625bd0))

# [2.8.0](https://github.com/pchuri/jira-cli/compare/v2.7.0...v2.8.0) (2026-05-10)


### Features

* **client:** add request timeout and retry with backoff ([#36](https://github.com/pchuri/jira-cli/issues/36)) ([8a99787](https://github.com/pchuri/jira-cli/commit/8a9978783edd157efa25fa0328a5949741d34cc1))

# [2.7.0](https://github.com/pchuri/jira-cli/compare/v2.6.0...v2.7.0) (2026-05-10)


### Bug Fixes

* **deps:** bump axios, follow-redirects, fast-uri to patched versions ([#33](https://github.com/pchuri/jira-cli/issues/33)) ([066176c](https://github.com/pchuri/jira-cli/commit/066176cd1528d82944f57cc8659c2ed45ec4dab3)), closes [#32](https://github.com/pchuri/jira-cli/issues/32) [#32](https://github.com/pchuri/jira-cli/issues/32)


### Features

* add jira install-skill command ([#31](https://github.com/pchuri/jira-cli/issues/31)) ([a40cb0c](https://github.com/pchuri/jira-cli/commit/a40cb0c6237b1482a459e260cabbfa869a1c4fbd))

# [2.6.0](https://github.com/pchuri/jira-cli/compare/v2.5.0...v2.6.0) (2026-04-28)


### Features

* add mTLS authentication support ([#27](https://github.com/pchuri/jira-cli/issues/27)) ([e62a8ca](https://github.com/pchuri/jira-cli/commit/e62a8cab8db1198dd5ef011f95bf068de784b64b))

# [2.5.0](https://github.com/pchuri/jira-cli/compare/v2.4.2...v2.5.0) (2026-04-26)


### Features

* **auth:** support Atlassian scoped API tokens via Cloud ID ([#29](https://github.com/pchuri/jira-cli/issues/29)) ([b2cddf3](https://github.com/pchuri/jira-cli/commit/b2cddf304fc47b002ca5231968c40afb614a5c06)), closes [#28](https://github.com/pchuri/jira-cli/issues/28)

## [2.4.2](https://github.com/pchuri/jira-cli/compare/v2.4.1...v2.4.2) (2026-04-20)


### Bug Fixes

* **issue:** honor list filter options that were silently ignored ([#26](https://github.com/pchuri/jira-cli/issues/26)) ([bbb9476](https://github.com/pchuri/jira-cli/commit/bbb9476addeabf820f4321512ba76183a8ed4c51))

## [2.4.1](https://github.com/pchuri/jira-cli/compare/v2.4.0...v2.4.1) (2026-04-19)


### Bug Fixes

* **security:** escape JQL string values to prevent injection ([#25](https://github.com/pchuri/jira-cli/issues/25)) ([f5678dd](https://github.com/pchuri/jira-cli/commit/f5678ddbb57146d730904aea83543fdc32816c54))

# [2.4.0](https://github.com/pchuri/jira-cli/compare/v2.3.3...v2.4.0) (2026-04-19)


### Features

* **issue:** add remote link support ([#24](https://github.com/pchuri/jira-cli/issues/24)) ([864cb2d](https://github.com/pchuri/jira-cli/commit/864cb2de77ab8774ba9d22d0a56543d4cbb63e3a)), closes [#23](https://github.com/pchuri/jira-cli/issues/23)

## [2.3.3](https://github.com/pchuri/jira-cli/compare/v2.3.2...v2.3.3) (2026-04-11)


### Bug Fixes

* convert ADF description to text for markdown/detail output ([#22](https://github.com/pchuri/jira-cli/issues/22)) ([25ecf91](https://github.com/pchuri/jira-cli/commit/25ecf9153cd532ff64b29277cfd9416d56fecc0e)), closes [#21](https://github.com/pchuri/jira-cli/issues/21)

## [2.3.2](https://github.com/pchuri/jira-cli/compare/v2.3.1...v2.3.2) (2026-04-01)


### Bug Fixes

* handle SAML/SSO HTML responses in API version fallback ([#20](https://github.com/pchuri/jira-cli/issues/20)) ([840b608](https://github.com/pchuri/jira-cli/commit/840b608dd85c04b877e5690fb5c4029ffbcd9018))

## [2.3.1](https://github.com/pchuri/jira-cli/compare/v2.3.0...v2.3.1) (2025-12-31)


### Bug Fixes

* support Jira REST API v3 (v2 fallback) ([0c1fe3d](https://github.com/pchuri/jira-cli/commit/0c1fe3d2ce38768e93cef2a904ac75d2d1cf6e09)), closes [#18](https://github.com/pchuri/jira-cli/issues/18)

# [2.3.0](https://github.com/pchuri/jira-cli/compare/v2.2.0...v2.3.0) (2025-12-29)


### Features

* add comment management commands ([#17](https://github.com/pchuri/jira-cli/issues/17)) ([822c733](https://github.com/pchuri/jira-cli/commit/822c73349f4b349a12d256b10d0217e95e9ce51d))

# [2.2.0](https://github.com/pchuri/jira-cli/compare/v2.1.2...v2.2.0) (2025-12-11)


### Features

* add markdown export support for issues ([#15](https://github.com/pchuri/jira-cli/issues/15)) ([9691ea5](https://github.com/pchuri/jira-cli/commit/9691ea5df66d7cb21ad2fe99e78fa9ee81916769))

## [2.1.2](https://github.com/pchuri/jira-cli/compare/v2.1.1...v2.1.2) (2025-12-10)


### Bug Fixes

* resolve option parsing conflict in issue subcommands ([#14](https://github.com/pchuri/jira-cli/issues/14)) ([efe6be8](https://github.com/pchuri/jira-cli/commit/efe6be867f4fcda181a156b7385c40bc1df7a136))

## [2.1.1](https://github.com/pchuri/jira-cli/compare/v2.1.0...v2.1.1) (2025-12-10)


### Bug Fixes

* handle currentUser assignee filter correctly in JQL ([#13](https://github.com/pchuri/jira-cli/issues/13)) ([91b1306](https://github.com/pchuri/jira-cli/commit/91b13061209fc4644f62c1fd43a3c3a78812a84c))

# [2.1.0](https://github.com/pchuri/jira-cli/compare/v2.0.0...v2.1.0) (2025-12-10)


### Features

* make username optional for Bearer token authentication ([#12](https://github.com/pchuri/jira-cli/issues/12)) ([d9762ad](https://github.com/pchuri/jira-cli/commit/d9762ad19804d50039a2d7f6a8a63d47f609bd81))

# [2.0.0](https://github.com/pchuri/jira-cli/compare/v1.1.1...v2.0.0) (2025-12-10)


* feat!: remove interactive mode for full automation support (#11) ([872a39c](https://github.com/pchuri/jira-cli/commit/872a39ccb49415c62d9c970eef0597c534a2a9e6)), closes [#11](https://github.com/pchuri/jira-cli/issues/11)


### BREAKING CHANGES

* Removed all interactive prompts and inquirer dependency.

- Remove 'jira init' command - use 'jira config' with explicit flags
- Issue create/edit now require all options via CLI flags
- Add --description-file option for multi-line descriptions
- Issue delete requires --force flag
- Sprint list requires --board when multiple boards exist
- Remove inquirer dependency

Migration guide added in MIGRATION.md.

This change makes the CLI fully scriptable for CI/CD pipelines.

## [1.1.1](https://github.com/pchuri/jira-cli/compare/v1.1.0...v1.1.1) (2025-11-18)


### Bug Fixes

* honor issue flags in non-interactive mode ([#8](https://github.com/pchuri/jira-cli/issues/8)) ([95aaf54](https://github.com/pchuri/jira-cli/commit/95aaf5407fcbc0b172a58424d1b2e434afcca51e))

# [1.1.0](https://github.com/pchuri/jira-cli/compare/v1.0.1...v1.1.0) (2025-10-21)


### Features

* support token-only authentication without username ([#7](https://github.com/pchuri/jira-cli/issues/7)) ([8e2589f](https://github.com/pchuri/jira-cli/commit/8e2589fe1cfe39dd89ab55446c926ff76142ab3d))

## [1.0.1](https://github.com/pchuri/jira-cli/compare/v1.0.0...v1.0.1) (2025-10-12)


### Bug Fixes

* trigger release after hotfix ([1bf5509](https://github.com/pchuri/jira-cli/commit/1bf5509304c06241d2be9ab2b3a55b19f7aa44f8))

# 1.0.0 (2025-06-28)


### Bug Fixes

* **ci:** add workflow permissions and make codecov optional ([056eeab](https://github.com/pchuri/jira-cli/commit/056eeab325c7c1c5e3be6acea5639abec0cf8e55))
* **release:** disable husky hooks for semantic-release ([8232ddc](https://github.com/pchuri/jira-cli/commit/8232ddc9ebf1431f7985ecaec018d74ea24d39e1))


### Features

* initial release of modern JIRA CLI ([90012a1](https://github.com/pchuri/jira-cli/commit/90012a133d67f25a0592109bcfafe78f4c0a1544))


### BREAKING CHANGES

* Initial release with new CLI architecture

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-06-29

### 🎉 Initial Release

#### ✨ Added
- **Modern CLI Architecture**: Built with Factory pattern and Commander.js for extensibility
- **Complete Issue Management**: Full CRUD operations for JIRA issues
- **Project & Sprint Management**: Comprehensive project information and sprint monitoring
- **Smart Configuration**: Interactive setup with `jira init` command
- **Multiple Auth Methods**: Support for API tokens and environment variables
- **Beautiful Interface**: Formatted tables, colored output, and progress indicators
- **Advanced Search**: Powerful filtering with JQL-like queries
- **Analytics & Reporting**: Project insights and team performance metrics
- **Robust Error Handling**: User-friendly error messages and guidance
- **Comprehensive Testing**: Full test suite with Jest
- **Developer Experience**: ESLint configuration, GitHub Actions CI/CD
- **Security First**: Secure credential handling and security audit integration

#### 🏗️ Architecture
- Factory pattern for dependency injection
- IOStreams utility for consistent input/output
- Commander.js subcommands for scalable CLI structure
- Modular command organization for easy maintenance

#### 📚 Documentation
- Complete README with examples and API documentation
- Contributing guidelines for open source collaboration
- Code of Conduct for community standards
- Security policy for responsible disclosure

#### 🔧 Developer Tools
- GitHub Issue templates for bug reports and feature requests
- Automated CI/CD pipeline with GitHub Actions
- Test coverage reporting and code quality checks
- NPM package ready for distribution
- CLI help system and documentation
- Unit tests with Jest
- ESLint code quality checks
- Support for multiple output formats (table, JSON)
- Filtering options for issues (project, assignee, status)
- Debug mode for troubleshooting

### Features
- 📋 Complete issue lifecycle management
- 📊 Project analytics and insights  
- 🏃 Sprint tracking and status monitoring
- ⚙️ Easy configuration with multiple setup options
- 🎨 Rich, colorful terminal output
- 🔍 Powerful search capabilities
- 📈 Usage analytics (with opt-out option)
- 🔧 Interactive prompts for complex operations

### Configuration
- Interactive setup: `jira init`
- Environment variables: `JIRA_DOMAIN`, `JIRA_USERNAME`, `JIRA_API_TOKEN`
- Command-line configuration: `jira config`
- Secure credential storage

### Commands Available
- `init` - Initialize CLI configuration
- `issue` - Manage JIRA issues (list, get, create, update, delete)
- `project` - View project information and statistics
- `sprint` - Monitor sprints and boards
- `config` - Manage configuration settings
- `search` - Search for issues with queries

### Technical Details
- Built with Node.js and modern JavaScript
- Uses Axios for HTTP requests to JIRA REST API
- Commander.js for CLI argument parsing
- Inquirer.js for interactive prompts
- Chalk for colored terminal output
- CLI-table3 for formatted tables
- Ora for loading spinners
- Conf for configuration management

### Documentation
- Comprehensive README with usage examples
- API documentation for developers
- Contributing guidelines
- Troubleshooting guide
- Example workflows and scripts
