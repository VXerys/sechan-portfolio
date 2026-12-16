import { test } from "node:test";
import assert from "node:assert/strict";

import { projects } from "../../content/portfolio.ts";
import { caseStudyHref, findCaseStudy } from "./case-order.ts";

test("every project has a case study address that names its slug (AC-096)", () => {
  for (const project of projects) {
    assert.match(project.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, project.slug);
    assert.equal(caseStudyHref(project.slug), `/work/${project.slug}`);
    assert.equal(findCaseStudy(projects, project.slug)?.project, project);
  }
});

test("following Next project visits every case study once and wraps to the first", () => {
  const seen: string[] = [];
  let slug = projects[0].slug;
  for (let step = 0; step < projects.length; step += 1) {
    const found = findCaseStudy(projects, slug);
    assert.ok(found);
    assert.notEqual(found.next.slug, slug);
    seen.push(slug);
    slug = found.next.slug;
  }
  assert.equal(slug, projects[0].slug);
  assert.deepEqual([...seen].sort(), projects.map((project) => project.slug).sort());
});

test("an unknown slug has no case study", () => {
  assert.equal(findCaseStudy(projects, "not-a-project"), null);
});
