# Discoverability

Improve the files each reader sees, then find the places those readers already use. Presentation keeps visitors; distribution brings the first ones. Strong presentation can still be outranked in GitHub search for a repo's own name, where stars influence best match.

## Evidence grades

- **CONFIRMED:** an official source states the platform behavior. Save its URL, source date, access date and expiry.
- **PRACTICE:** a useful procedure supported by a dated observation. Record the query and result; its effect on rank stays a separate claim.
- **REPORTED:** a named external study or provider reports the effect. Read that source and preserve its scope before presenting it as advice.

## Repository surfaces

| Grade | Tactic | Source and action |
|---|---|---|
| CONFIRMED | Put primary category and host terms in `name`, `description` and `topics`: default GitHub repository search queries `in:name,description,topics` and omits `README.md` unless `in:readme` is added. | [Searching for repositories](https://docs.github.com/en/search-github/searching-on-github/searching-for-repositories); check default search scope on the ask date. |
| CONFIRMED | Use relevant GitHub topics, at most 20 and at most 50 characters each. | [GitHub topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics); re-check limits before setting them. |
| CONFIRMED | Keep the social preview image under 1 MB. | [Social preview](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview); inspect the rendered preview. |
| CONFIRMED | Keep the useful README first; GitHub truncates content beyond 500 KiB. | [About READMEs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes); link long guides from the index. |
| CONFIRMED | Allow answer-engine search crawlers (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`) in product-site `robots.txt` separately from model-training crawlers (`GPTBot`, `ClaudeBot`). | Re-check [OpenAI crawlers](https://developers.openai.com/api/docs/bots), [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) and [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) on the ask date. |
| PRACTICE | Keep About, package description, lead and canonical URLs in one facts source. | Run the checker and compare published metadata to the tag after each release. This reduces conflicting descriptions. |
| PRACTICE | Put search terms in descriptive headings and brand on the command. | Capture a dated cold read and search baseline; assess whether readers can find the right task. |
| PRACTICE | Use question headings, concise answers and sourced comparisons. | Check comprehension separately from rank. Publish a comparison when it helps the reader choose. |
| PRACTICE | Generate llms.txt with labelled absolute links. | Follow the [proposal](https://llmstxt.org/); test agent retrieval and link resolution. |
| REPORTED | Question and comparison pages can be cited more often by answer engines. | Read the repo-GEO synthesis in [github-morestar-skill](https://github.com/everest-an/github-morestar-skill) and the evidence-labelled findings in [legends-github](https://github.com/avalonreset/legends-github) on the ask date. Follow their cited studies and record each corpus and method before making a causal claim. |
| REPORTED | Bing results can feed ChatGPT search. | Re-check [ChatGPT search documentation](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt); include Bing Webmaster verification in the site handoff when applicable. |
| REPORTED | llms.txt may receive little direct crawler traffic. | Treat the observations in [legends-github](https://github.com/avalonreset/legends-github) as reported; follow their original sources on the ask date. Measure actual request logs and keep agent-index usefulness separate from traffic. |

Read official limits within the Discover stage's window. When web access is unavailable, keep the research rows UNVERIFIED while preparing metadata and copy.

## Earn discovery

Earn stars through useful releases, reproducible examples and relevant listings. GitHub's [Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies) prohibit rank abuse, including automated starring or following. Never buy stars, exchange them or ask for coordinated votes.

Keep a dated search log: exact query, engine, returned source, rank when visible and access date. Track referrers and registry downloads as observations, including their collection limits and automation noise. A before/after change alone does not establish cause.
