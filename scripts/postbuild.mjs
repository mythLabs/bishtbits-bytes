import rss from './rss.mjs'
import generateLlmsTxt from './llms.mjs'
import submitIndexNow from './indexnow.mjs'

async function postbuild() {
  await rss()
  generateLlmsTxt()
  if (process.env.INDEXNOW_SUBMIT === '1') {
    await submitIndexNow()
  }
}

postbuild()
