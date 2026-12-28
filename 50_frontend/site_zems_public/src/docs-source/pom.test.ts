// @vitest-environment node
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {readPom} from '@/docs-source/pom';
import {ALPHA_POM, createFixtureRepo, type FixtureRepo} from '@/docs-source/test-support/fixture-repo';

describe('readPom', () => {
  let repo: FixtureRepo;

  beforeEach(() => {
    repo = createFixtureRepo();
  });

  afterEach(() => {
    repo.remove();
  });

  it("takes the project's own coordinate, never a commented, parent or dependency one", () => {
    expect(readPom(repo.root, '10_lib/alpha')).toEqual({
      artifactId: 'alpha',
      coordinate: 'dev.zems.lib:alpha',
      description: 'The alpha library.',
    });
  });

  it('gives an empty description when the POM has none of its own', () => {
    repo.write(
      '10_lib/alpha/pom.xml',
      ALPHA_POM.replace('<description>The alpha library.</description>', '').replace(
        '<artifactId>dependency_artifact</artifactId>',
        '<artifactId>dependency_artifact</artifactId><description>Not mine.</description>'
      )
    );

    expect(readPom(repo.root, '10_lib/alpha').description).toBe('');
  });

  it.each(['dependencyManagement', 'build', 'profiles'])('takes no element from inside <%s>', (section) => {
    repo.write(
      '10_lib/alpha/pom.xml',
      ALPHA_POM.replace(
        '<groupId>dev.zems.lib</groupId>',
        `<${section}><groupId>org.foreign</groupId></${section}><groupId>dev.zems.lib</groupId>`
      )
    );

    expect(readPom(repo.root, '10_lib/alpha').coordinate).toBe('dev.zems.lib:alpha');
  });

  it('decodes the XML entities of a description', () => {
    repo.write('10_lib/alpha/pom.xml', ALPHA_POM.replace('The alpha library.', 'Lists &amp; maps of &lt;T&gt;.'));

    expect(readPom(repo.root, '10_lib/alpha').description).toBe('Lists & maps of <T>.');
  });
});
