const fs = require('node:fs');

/** Returns the CHANGELOG section of a version, without its heading. */
function changelogSection(changelog, version) {
  const lines = changelog.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((line) => line.startsWith(`## [${version}]`));
  if (start < 0) return '';
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## ['));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim();
}

/**
 * Creates the GitHub release of a tag and attaches the skill package.
 * The tag is `<prefix>MAJOR.MINOR.PATCH`, with `v` as the default prefix.
 * Fails when the release already exists so a release is never overwritten.
 */
module.exports = async function release({ github, context, tag, prefix = 'v', title, zipPath, assetName, changelogPath }) {
  const pattern = new RegExp(`^${prefix}(\\d+\\.\\d+\\.\\d+)$`);
  const match = pattern.exec(tag);
  if (!match) throw new Error(`"${tag}" is not a ${prefix}MAJOR.MINOR.PATCH tag`);
  const version = match[1];
  const { owner, repo } = context.repo;
  const existing = await github.rest.repos.getReleaseByTag({ owner, repo, tag }).catch((error) => {
    if (error.status === 404) return null;
    throw error;
  });
  if (existing) throw new Error(`Release ${tag} already exists`);

  const body = changelogSection(fs.readFileSync(changelogPath, 'utf8'), version);
  const created = await github.rest.repos.createRelease({
    owner,
    repo,
    tag_name: tag,
    name: title ? `${title} ${version}` : tag,
    body: body || `Release ${tag}`,
  });
  await github.rest.repos.uploadReleaseAsset({
    owner,
    repo,
    release_id: created.data.id,
    name: assetName,
    data: fs.readFileSync(zipPath),
    headers: { 'content-type': 'application/zip' },
  });
  return created.data.html_url;
};

module.exports.changelogSection = changelogSection;
