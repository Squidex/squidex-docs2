// AUTO-GENERATED from SUMMARY.md by scripts/migrate-gitbook.mjs. Edit by hand after migration.
/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docs: [
    {
      "type": "doc",
      "id": "README",
      "label": "Welcome to Squidex"
    },
    {
      "type": "category",
      "label": "Getting Started",
      "items": [
        {
          "type": "doc",
          "id": "01-getting-started/squidex-cloud",
          "label": "Squidex Cloud"
        },
        // Right after Squidex Cloud, whose final step sends new users to these guides.
        {
          "type": "category",
          "label": "Quick Start Guides",
          "link": {
            "type": "doc",
            "id": "01-getting-started/quick-start-guides/README"
          },
          "collapsed": true,
          "items": [
            {
              "type": "doc",
              "id": "01-getting-started/quick-start-guides/run-a-starter",
              "label": "Run a Starter"
            }
          ]
        },
        {
          "type": "category",
          "label": "Installation Instructions",
          "link": {
            "type": "doc",
            "id": "01-getting-started/installation/README"
          },
          "collapsed": true,
          "items": [
            {
              "type": "category",
              "label": "Platforms",
              "link": {
                "type": "doc",
                "id": "01-getting-started/installation/platforms/README"
              },
              "collapsed": true,
              // Same order as the Platforms landing page: own server, then cloud providers,
              // then the deprecated guide last so it never comes before its replacement.
              "items": [
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-docker",
                  "label": "Install on Docker"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-kubernetes",
                  "label": "Install on Kubernetes"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-iis",
                  "label": "Install on IIS"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-aws-ec2",
                  "label": "Install on AWS EC2 using Docker"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-azure",
                  "label": "Install on Azure"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-azure-arm",
                  "label": "Install on Azure using ARM"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-gcp",
                  "label": "Install on Google Cloud Platform (GCP)"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-heroku",
                  "label": "Install on Heroku"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-render",
                  "label": "Install on Render"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-vultr",
                  "label": "Install on Vultr"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-weeny-cloud",
                  "label": "Install on Weeny Cloud"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/platforms/install-on-aws",
                  "label": "Install on AWS (Deprecated)"
                }
              ]
            },
            {
              "type": "category",
              "label": "Configuration",
              "link": {
                "type": "doc",
                "id": "01-getting-started/installation/configuration"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/configuration/deploying-the-image-resizer-service",
                  "label": "Deploying the Image Resizer Service"
                }
              ]
            },
            {
              "type": "doc",
              "id": "01-getting-started/installation/upgrading",
              "label": "Upgrading Squidex"
            },
            {
              "type": "category",
              "label": "Troubleshooting and Support",
              "link": {
                "type": "doc",
                "id": "01-getting-started/installation/troubleshooting-and-support/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/troubleshooting-and-support/diagnose-runtime-issues",
                  "label": "Diagnose Runtime Issues"
                },
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/troubleshooting-and-support/restore-deleted-apps",
                  "label": "Restoring Deleted Apps"
                }
              ]
            },
            {
              "type": "category",
              "label": "External Identity Providers",
              "link": {
                "type": "doc",
                "id": "01-getting-started/installation/external-identity-providers/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "01-getting-started/installation/external-identity-providers/azure-ad-oauth-with-squidex",
                  "label": "Azure AD (OAuth) with Squidex"
                }
              ]
            },
            // Unmaintained; kept last so it does not come before the maintained guides.
            {
              "type": "doc",
              "id": "01-getting-started/installation/install-identity",
              "label": "Install Identity (Deprecated)"
            }
          ]
        },
        {
          "type": "category",
          "label": "Contributing and Developing",
          "link": {
            "type": "doc",
            "id": "01-getting-started/contributing-and-developing/README"
          },
          "collapsed": true,
          "items": [
            {
              "type": "doc",
              "id": "01-getting-started/contributing-and-developing/building",
              "label": "Building"
            },
            {
              "type": "doc",
              "id": "01-getting-started/contributing-and-developing/developing",
              "label": "Developing"
            },
            {
              "type": "category",
              "label": "Extensions",
              "link": {
                "type": "doc",
                "id": "01-getting-started/contributing-and-developing/extensions/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "01-getting-started/contributing-and-developing/extensions/how-to-write-custom-rule-actions",
                  "label": "Custom Rule Action"
                }
              ]
            },
            // Same order as the landing page: "Work on the Code", then "Contribute".
            {
              "type": "doc",
              "id": "01-getting-started/contributing-and-developing/overview",
              "label": "Architecture"
            },
            {
              "type": "doc",
              "id": "01-getting-started/contributing-and-developing/contributing",
              "label": "Contributing"
            },
            {
              "type": "doc",
              "id": "01-getting-started/contributing-and-developing/translating",
              "label": "Translating"
            },
            {
              "type": "doc",
              "id": "01-getting-started/contributing-and-developing/creating-screenshots",
              "label": "Creating Screenshots"
            },
            {
              "type": "doc",
              "id": "01-getting-started/contributing-and-developing/squidex-docs-program",
              "label": "Squidex Docs Program"
            }
          ]
        },
        {
          "type": "doc",
          "id": "01-getting-started/roadmap",
          "label": "Roadmap"
        }
      ],
      "collapsed": false
    },
    {
      "type": "category",
      "label": "Documentation",
      "items": [
        {
          "type": "doc",
          "id": "02-documentation/introduction-and-use-case",
          "label": "Introduction and Use Case"
        },
        {
          "type": "doc",
          "id": "02-documentation/glossary",
          "label": "Glossary"
        },
        {
          "type": "category",
          "label": "Concepts",
          "link": {
            "type": "doc",
            "id": "02-documentation/concepts/README"
          },
          "collapsed": true,
          "items": [
            {
              "type": "doc",
              "id": "02-documentation/concepts/apps",
              "label": "Apps"
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/teams",
              "label": "Teams"
            },
            {
              "type": "category",
              "label": "Schemas",
              "link": {
                "type": "doc",
                "id": "02-documentation/concepts/schemas/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/concepts/schemas/modelling-relationships",
                  "label": "Modelling Relationships"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/concepts/schemas/field-rules",
                  "label": "Field Rules"
                }
              ]
            },
            {
              "type": "category",
              "label": "Content",
              "link": {
                "type": "doc",
                "id": "02-documentation/concepts/content/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/concepts/content/scheduled-publishing",
                  "label": "Scheduled Publishing"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/concepts/content/export",
                  "label": "Exporting Content"
                }
              ]
            },
            {
              "type": "category",
              "label": "Assets",
              "link": {
                "type": "doc",
                "id": "02-documentation/concepts/assets/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/concepts/assets/querying-assets",
                  "label": "Querying Assets"
                }
              ]
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/localization",
              "label": "Localization"
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/custom-partitions",
              "label": "Custom Partitions (WIP)"
            },
            // Same order and grouping as the Concepts landing page, which tells readers to go
            // top to bottom: automation and intelligence first, then operations and administration.
            {
              "type": "category",
              "label": "Rules",
              "link": {
                "type": "doc",
                "id": "02-documentation/concepts/rules"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/concepts/rules/publish-an-event-to-azure-queues-using-rules",
                  "label": "Publish an Event to Azure Queues using Rules"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/concepts/rules/populate-elasticsearch-index",
                  "label": "Populate Elasticsearch Index"
                }
              ]
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/workflows",
              "label": "Workflows"
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/ai",
              "label": "AI Features"
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/permissions",
              "label": "Roles & Permissions"
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/notifications",
              "label": "Notifications"
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/dashboard",
              "label": "Dashboard"
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/backups",
              "label": "Backups"
            },
            {
              "type": "doc",
              "id": "02-documentation/concepts/migrations",
              "label": "Migrations"
            },
            {
              "type": "category",
              "label": "Subscriptions",
              "link": {
                "type": "doc",
                "id": "02-documentation/concepts/subscriptions"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/concepts/subscriptions/app-subscriptions-v-s-team-subscriptions",
                  "label": "App Subscriptions v/s Team Subscriptions"
                }
              ]
            }
          ]
        },
        {
          "type": "category",
          "label": "Software Development Kits",
          "link": {
            "type": "doc",
            "id": "02-documentation/software-development-kits/README"
          },
          "collapsed": true,
          // Same order as the SDK table on the landing page.
          "items": [
            {
              "type": "category",
              "label": ".NET",
              "link": {
                "type": "doc",
                "id": "02-documentation/software-development-kits/net-standard/README"
              },
              "collapsed": true,
              // Current SDK first, matching the .NET landing page; the legacy v14 guide comes last.
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/software-development-kits/net-standard/version-v15-and-later",
                  "label": "Version v15 (and Later)"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/software-development-kits/net-standard/version-v14-and-earlier",
                  "label": "Version v14 (and Earlier)"
                }
              ]
            },
            {
              "type": "doc",
              "id": "02-documentation/software-development-kits/typescript",
              "label": "TypeScript"
            },
            {
              "type": "doc",
              "id": "02-documentation/software-development-kits/java",
              "label": "Java"
            },
            {
              "type": "doc",
              "id": "02-documentation/software-development-kits/php",
              "label": "PHP"
            },
            {
              "type": "doc",
              "id": "02-documentation/software-development-kits/python",
              "label": "Python"
            },
            {
              "type": "doc",
              "id": "02-documentation/software-development-kits/go",
              "label": "Go"
            }
          ]
        },
        {
          "type": "category",
          "label": "Developer Guides",
          "link": {
            "type": "doc",
            "id": "02-documentation/developer-guides/README"
          },
          "collapsed": true,
          "items": [
            // Same order and grouping as the Developer Guides landing page.
            // Integrate with the API.
            {
              "type": "category",
              "label": "API",
              "link": {
                "type": "doc",
                "id": "02-documentation/developer-guides/api-overview/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/api-overview/authentication",
                  "label": "Authentication"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/api-overview/postman",
                  "label": "Postman"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/api-overview/api",
                  "label": "Queries"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/api-overview/graphql",
                  "label": "GraphQL"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/api-overview/assets-api",
                  "label": "Assets"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/api-overview/errors",
                  "label": "Errors & Status Codes"
                }
              ]
            },
            {
              "type": "doc",
              "id": "02-documentation/developer-guides/automation-tools",
              "label": "Automation Tools (CLI)"
            },
            {
              "type": "doc",
              "id": "02-documentation/developer-guides/embed-content",
              "label": "Embed Content"
            },
            {
              "type": "doc",
              "id": "02-documentation/developer-guides/preview",
              "label": "Preview Content"
            },
            // Customize Behavior: Custom Workflows and Rule Formatting build on Scripting.
            {
              "type": "category",
              "label": "Scripting",
              "link": {
                "type": "doc",
                "id": "02-documentation/developer-guides/scripting/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/scripting/execution-and-variables",
                  "label": "Execution and Variables"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/scripting/use-cases",
                  "label": "Use Cases"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/scripting/scripting-helper-methods",
                  "label": "Scripting Helper Methods"
                }
              ]
            },
            {
              "type": "doc",
              "id": "02-documentation/developer-guides/workflows",
              "label": "Custom Workflows"
            },
            {
              "type": "category",
              "label": "Rule Formatting",
              "link": {
                "type": "doc",
                "id": "02-documentation/developer-guides/rule-formatting/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/rule-formatting/simple",
                  "label": "Simple"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/rule-formatting/script",
                  "label": "Script"
                },
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/rule-formatting/liquid",
                  "label": "Liquid"
                }
              ]
            },
            // Extend the Management UI.
            {
              "type": "doc",
              "id": "02-documentation/developer-guides/editors",
              "label": "Custom Editors"
            },
            {
              "type": "doc",
              "id": "02-documentation/developer-guides/custom-sidebars",
              "label": "Custom Sidebars"
            },
            {
              "type": "category",
              "label": "Tutorials",
              "link": {
                "type": "doc",
                "id": "02-documentation/developer-guides/tutorials/README"
              },
              "collapsed": true,
              "items": [
                {
                  "type": "doc",
                  "id": "02-documentation/developer-guides/tutorials/building-a-nextjs-blog-with-squidex",
                  "label": "Building a Blog with Squidex and Next.js"
                }
              ]
            }
          ]
        }
      ],
      "collapsed": false
    },
    {
      "type": "category",
      "label": "Archive",
      "items": [
        {
          "type": "doc",
          "id": "04-next/3.0-compatibility",
          "label": "Squidex 3.0: API Changes (Historical)"
        }
      ],
      "collapsed": true
    }
  ],
};

module.exports = sidebars;
