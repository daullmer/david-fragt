#!/usr/bin/env node
// Validates src/data/categories.json and src/data/questions.json.
// Run with `npm run validate:data`. Used in CI so a broken question/category
// added via PR fails fast instead of breaking the live site.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dir = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(dir, "..", "src", "data");

function loadJson(name) {
  const filePath = path.join(dataDir, name);
  const raw = readFileSync(filePath, "utf-8");
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`${name} is not valid JSON: ${error.message}`);
  }
}

const errors = [];

const categories = loadJson("categories.json");
const questions = loadJson("questions.json");

if (!Array.isArray(categories)) errors.push("categories.json must be an array");
if (!Array.isArray(questions)) errors.push("questions.json must be an array");

const categoryIds = new Set();
if (Array.isArray(categories)) {
  categories.forEach((category, i) => {
    const label = `categories.json[${i}]`;
    if (!category.id || typeof category.id !== "string") {
      errors.push(`${label}: missing/invalid "id"`);
    } else if (categoryIds.has(category.id)) {
      errors.push(`${label}: duplicate id "${category.id}"`);
    } else {
      categoryIds.add(category.id);
    }
    if (!category.name || typeof category.name !== "string") {
      errors.push(`${label}: missing/invalid "name"`);
    }
    if (!category.slug || typeof category.slug !== "string") {
      errors.push(`${label}: missing/invalid "slug"`);
    }
    if (typeof category.sortOrder !== "number") {
      errors.push(`${label}: "sortOrder" must be a number`);
    }
  });
}

const questionIds = new Set();
if (Array.isArray(questions)) {
  questions.forEach((question, i) => {
    const label = `questions.json[${i}]`;
    if (!question.id || typeof question.id !== "string") {
      errors.push(`${label}: missing/invalid "id"`);
    } else if (questionIds.has(question.id)) {
      errors.push(`${label}: duplicate id "${question.id}"`);
    } else {
      questionIds.add(question.id);
    }
    if (!question.text || typeof question.text !== "string") {
      errors.push(`${label}: missing/invalid "text"`);
    }
    if (!question.categoryId || typeof question.categoryId !== "string") {
      errors.push(`${label}: missing/invalid "categoryId"`);
    } else if (!categoryIds.has(question.categoryId)) {
      errors.push(
        `${label}: categoryId "${question.categoryId}" does not match any category in categories.json`
      );
    }
    if (question.faq !== null && typeof question.faq !== "undefined" && typeof question.faq !== "string") {
      errors.push(`${label}: "faq" must be a string or null`);
    }
  });
}

if (errors.length > 0) {
  console.error(`Found ${errors.length} problem(s) in src/data/:\n`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `OK: ${categories.length} categories, ${questions.length} questions.`
);
