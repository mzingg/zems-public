import fs from 'node:fs';
import path from 'node:path';
import {MissingContentError} from '@/docs-source/missing-content';

export type Pom = {artifactId: string; coordinate: string; description: string};

const COMMENT = /<!--[\s\S]*?-->/g;
const FOREIGN_SECTIONS = /<(parent|dependencies|dependencyManagement|build|profiles|reporting)>[\s\S]*?<\/\1>/g;
const ENTITIES: Readonly<Record<string, string>> = {lt: '<', gt: '>', quot: '"', apos: "'", amp: '&'};

function element(xml: string, name: string): string {
  const value = new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(xml)?.[1] ?? '';
  return value
    .replace(/&(lt|gt|quot|apos|amp);/g, (_entity, key: string) => ENTITIES[key])
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The module's own coordinate and description, never those of its parent or dependencies; the description is '' when
 * the POM has none.
 *
 * @throws MissingContentError when the POM has no groupId or artifactId of its own
 */
export function readPom(root: string, moduleDir: string): Pom {
  const sourcePath = `${moduleDir}/pom.xml`;
  const xml = fs.readFileSync(path.join(root, sourcePath), 'utf8').replace(COMMENT, '').replace(FOREIGN_SECTIONS, '');
  const groupId = element(xml, 'groupId');
  const artifactId = element(xml, 'artifactId');
  if (!groupId) throw new MissingContentError(sourcePath, 'a groupId');
  if (!artifactId) throw new MissingContentError(sourcePath, 'an artifactId');
  return {artifactId, coordinate: `${groupId}:${artifactId}`, description: element(xml, 'description')};
}
