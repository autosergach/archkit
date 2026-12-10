import { input } from '@inquirer/prompts';
import { UserInputError } from 'archkit-core';

const PROJECT_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
const PACKAGE_NAME_PATTERN = /^(@[a-z0-9_-]+\/)?[a-z0-9][a-z0-9._-]*$/;

export function normalizePackageName(value: string): string {
  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
    .replace(/-+/g, '-');
}

function validateProjectName(value: string): true | string {
  return PROJECT_NAME_PATTERN.test(value)
    ? true
    : 'Use a single directory name starting with a letter or digit. Use --out for the parent.';
}

export async function collectAnswers(defaults: {
  projectName: string | undefined;
  packageName: string | undefined;
}) {
  if (defaults.projectName === undefined && !process.stdin.isTTY) {
    throw new UserInputError(
      'Project name required without a terminal. Try archkit create my-lib.',
    );
  }

  const projectName =
    defaults.projectName ??
    (await input({
      message: 'Project name:',
      required: true,
      validate: validateProjectName,
    }));
  const valid = validateProjectName(projectName);
  if (valid !== true) throw new UserInputError(valid);

  const packageName = defaults.packageName ?? normalizePackageName(projectName);
  if (packageName.length > 214 || !PACKAGE_NAME_PATTERN.test(packageName)) {
    throw new UserInputError(
      `Invalid npm package name: ${packageName}. Use --package-name to specify a lowercase name.`,
    );
  }
  return { projectName, packageName };
}
