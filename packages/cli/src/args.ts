import { cac } from 'cac';
import { UserInputError } from 'archkit-core';

import pkg from '../package.json' with { type: 'json' };

export type ParsedArgs = {
  command: 'create' | 'help';
  projectName: string | undefined;
  flags: {
    out: string | undefined;
    packageName: string | undefined;
    dryRun: boolean;
  };
};

export function parseArgs(argv: string[]): ParsedArgs {
  const cli = cac('archkit');
  let result: ParsedArgs = {
    command: 'help',
    projectName: undefined,
    flags: { out: undefined, packageName: undefined, dryRun: false },
  };

  cli
    .command('create [project-name]', 'Scaffold a library in a new directory')
    .option('--out <dir>', 'Parent directory', { default: '.' })
    .option('--package-name <name>', 'npm name (default: normalized project name)')
    .option('--skip-install', 'Accepted for compatibility. Installation is always manual.')
    .option('--dry-run', 'Preview changes without writing files')
    .action((projectName: string | undefined, options: Record<string, unknown>) => {
      if (cli.args.length > 1 || (Array.isArray(options['--']) && options['--'].length > 0)) {
        throw new UserInputError('Expected at most one project name. See archkit create --help.');
      }
      // Repeated flags are arrays in cac. A malformed preview must never trigger writes.
      if (options.dryRun !== undefined && options.dryRun !== true) {
        throw new UserInputError('Pass --dry-run once without a value.');
      }
      result = {
        command: 'create',
        projectName,
        flags: {
          out: stringOption(options.out, '--out'),
          packageName: stringOption(options.packageName, '--package-name'),
          dryRun: options.dryRun === true,
        },
      };
    });

  cli.help();
  cli.version(pkg.version);

  if (argv.length === 2) {
    cli.outputHelp();
    return result;
  }

  const { options } = cli.parse(argv, { run: false });
  if (options.help || options.version) {
    if (cli.matchedCommand && options.version) cli.outputVersion();
    return result;
  }
  if (!cli.matchedCommand) {
    throw new UserInputError(`Unknown command or option "${argv[2]}". Run archkit --help.`);
  }
  cli.runMatchedCommand();
  return result;
}

function stringOption(value: unknown, flag: string): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !value.trim()) {
    throw new UserInputError(`Expected one value for ${flag}.`);
  }
  return value;
}
