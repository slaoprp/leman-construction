import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import ts from 'typescript'

/**
 * Chaque contrôleur se construit SANS argument — comme le fait le conteneur
 * d'Adonis, qui ne sait pas injecter un paramètre sans `@inject()`.
 *
 * `SiteContentController` (CMS retiré depuis) déclarait `repoFactory?` (optionnel, sans valeur
 * par défaut) : `Function.length` valait 1, le conteneur tentait l'injection
 * et chaque requête d'édition répondait 500 (« Cannot construct ... »).
 * Vu le 2026-10-18 dans l'image, sur le premier parcours de locataire réel ;
 * les tests unitaires construisaient le contrôleur à la main.
 *
 * Lu dans le source (AST) plutôt qu'importé : la plupart des contrôleurs
 * exigent une application Adonis démarrée pour s'importer.
 */
const roots = ['app/controllers', 'modules']

function controllerFiles(): string[] {
  const out: string[] = []
  for (const root of roots) {
    const base = new URL(`../../${root}/`, import.meta.url)
    for (const entry of readdirSync(base, { recursive: true }) as string[]) {
      if (/(^|\/)(\w+_)?controller\.ts$/.test(entry)) out.push(`${root}/${entry}`)
    }
  }
  return out
}

function requiredConstructorParams(file: string): string[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'),
    ts.ScriptTarget.Latest,
    true
  )
  const required: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isConstructorDeclaration(node)) {
      for (const param of node.parameters) {
        if (!param.initializer && !param.dotDotDotToken) required.push(param.name.getText())
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return required
}

describe('Contrôleurs constructibles par le conteneur', () => {
  const files = controllerFiles()

  it('lit au moins un contrôleur', () => {
    expect(files.length).toBeGreaterThan(5)
  })

  for (const file of files) {
    it(`${file} n'exige aucun argument de constructeur`, () => {
      expect(requiredConstructorParams(file), `${file} : paramètre sans valeur par défaut`).toEqual([])
    })
  }
})
