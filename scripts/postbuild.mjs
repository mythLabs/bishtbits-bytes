import rss from './rss.mjs'
import generateLlmsTxt from './llms.mjs'

async function postbuild() {
  await rss()
  generateLlmsTxt()
}

postbuild()
