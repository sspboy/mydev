#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const templatePath = path.resolve(scriptDir, '..', 'references', 'new_view_code.md')

function usageText() {
  return `用法:
  node .codex/skills/vue/scripts/create-view.mjs --name <文件名称> --file <创建路径> [--force]

说明:
  读取 .codex/skills/vue/references/new_view_code.md，
  写入 <创建路径>/<文件名称>.vue。
  文件名称可带或不带 .vue 后缀；默认拒绝覆盖已有文件。`
}

function fail(message, code = 1) {
  console.error(message)
  process.exit(code)
}

function parseArgs(argv) {
  const options = { name: '', file: '', force: false, help: false }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]

    if (arg === '--name' || arg === '-n') {
      options.name = argv[index + 1] ?? ''
      index += 1
    } else if (arg === '--file' || arg === '-f') {
      options.file = argv[index + 1] ?? ''
      index += 1
    } else if (arg === '--force') {
      options.force = true
    } else if (arg === '--help' || arg === '-h') {
      options.help = true
    } else {
      fail(`未知参数: ${arg}\n\n${usageText()}`)
    }
  }

  return options
}

const options = parseArgs(process.argv.slice(2))

if (options.help) {
  console.log(usageText())
  process.exit(0)
}

if (!options.name) {
  fail('请补充缺失的 文件名称 参数。')
}

if (!options.file) {
  fail('请补充缺失的 创建路径 参数。')
}

const targetDirectory = path.resolve(options.file)
if (!fs.existsSync(targetDirectory) || !fs.statSync(targetDirectory).isDirectory()) {
  fail('提交正确的文件创建路径。')
}

const rawName = options.name.trim()
if (!rawName || rawName === '.' || rawName === '..') {
  fail('请提交正确的文件名称。')
}
if (/[\\/]/.test(rawName) || /[\u0000-\u001f]/.test(rawName)) {
  fail('文件名称不能包含路径分隔符或控制字符。')
}
if (/[<>:"|?*]/.test(rawName)) {
  fail('文件名称包含当前系统不允许的字符。')
}

const fileName = rawName.toLowerCase().endsWith('.vue') ? rawName : `${rawName}.vue`
const targetFile = path.join(targetDirectory, fileName)

if (path.dirname(targetFile) !== targetDirectory) {
  fail('提交正确的文件创建路径。')
}

if (fs.existsSync(targetFile) && !options.force) {
  fail(`目标文件已存在: ${targetFile}\n如需覆盖，请显式加 --force。`)
}

if (!fs.existsSync(templatePath)) {
  fail(`模板文件不存在: ${templatePath}`)
}

let template = fs.readFileSync(templatePath, 'utf8')
if (template.charCodeAt(0) === 0xFEFF) {
  template = template.slice(1)
}

fs.writeFileSync(targetFile, template, 'utf8')
console.log(`已创建: ${targetFile}`)
console.log(`模板来源: ${templatePath}`)