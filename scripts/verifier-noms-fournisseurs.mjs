#!/usr/bin/env node
// Contrôle bloquant du site compilé : aucun nom de fournisseur dans assets/.
// Ce dépôt est public : les noms ne sont stockés que sous forme d'empreintes SHA-256.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const dossier = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, '..', 'assets'))
const EMPREINTES = new Set([
  'eeba97835cb58f24cb2de764b5eea393f2e6fbd787fc7512bd9408ececb7d0b4',
  '646504bbf6e8a3fdcc01814ebb7c729d20db8843b2d11c90674fb8a5c7760fbb',
])
const empreinte = (mot) => createHash('sha256').update(mot).digest('hex')

if (!existsSync(dossier)) {
  console.error('ÉCHEC : le dossier assets/ est absent.')
  process.exit(1)
}

const fautes = readdirSync(dossier).filter((nom) => {
  const texte = `${nom} ${readFileSync(path.join(dossier, nom), 'utf8')}`.toLowerCase()
  return [...new Set(texte.match(/[a-z]+/g))].some((mot) => EMPREINTES.has(empreinte(mot)))
})

if (fautes.length) {
  console.error('ÉCHEC : un nom de fournisseur est réapparu dans assets/ :')
  for (const nom of fautes) console.error(`- ${nom}`)
  process.exit(1)
}

console.log('OK : aucun nom de fournisseur dans assets/.')
