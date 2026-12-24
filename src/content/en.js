import projects from './stories.en.js';

export default {
  lang: 'en', other: 'vi', otherLabel: 'VI', otherName: 'Bản tiếng Việt',
  name: 'Nguyễn Hoàng Đức Phú', short: 'Đức Phú',
  title: 'Nguyễn Hoàng Đức Phú, data and products for fintech',
  description: 'Three fintech products running live: the digital bank NeoViet 360, VN Market Risk for securities firms, and RoundTrip AML for finding money laundering.',
  skip: 'Skip to the projects', nav: { projects: 'Projects', about: 'About', contact: 'Contact', main: 'Main' },
  hero: {
    line: 'I build data and products for fintech, from the first requirement to the day they run live.', cta: 'See the three projects',
    more: 'Scroll to fly over the fields.', note: (a, b) => `These rice terraces are the VN\u2011Index from ${a} to ${b}.`,
    fieldTitle: 'Seven years of the VN\u2011Index, one strip per year', fieldHelp: 'High ground means a high index. Hover or tap the fields to read any session, or jump to a day worth remembering:',
    marks: { max: 'Highest close', min: 'Lowest close', fall: 'Biggest one-day fall', rise: 'Biggest one-day rise' }, points: 'points'
  },
  read: 'Read the project story', live: 'Open the live product', code: 'View the source', back: 'Back to the main page', next: 'Next project', tabsLabel: 'Parts of the story',
  tabs: [['problem', 'Problem'], ['requirements', 'Requirements'], ['data', 'Data and engineering'], ['results', 'Results'], ['limits', 'Limits']],
  words: { onward: 'Next:', before: 'Before', after: 'With the product', done: 'Done when', why: 'Why', trade: 'Trade-off' },
  facts: { role: 'Role', tech: 'Technology', state: 'Status' },
  about: {
    title: 'One fintech trunk, four data roots',
    text: 'I am a final-year Fintech student at the University of Economics and Law, VNU-HCM. I usually start by writing down who will use the product and what they need to decide, and only then choose the data and the technology.',
    tree: 'A banyan with four large roots, each leading down to one area of work',
    roots: [
      ['Business analysis', 'Business requirements, personas, process flows and acceptance criteria.'],
      ['Data analysis', 'SQL, Power BI, Excel. Turned 99,201 sample transactions into 6 findings, each with evidence and a proposal.'],
      ['Data engineering', 'Python, PySpark, Databricks, dbt, PostgreSQL. Data for 711 stocks refreshes itself every trading day.'],
      ['Data science', 'Risk scoring, money laundering detection, spending forecasts, AI answers that cite their sources.']
    ],
    waysTitle: 'How I work',
    ways: [
      ['Ask about the user first', 'Who uses this product, and what do they decide with it? I write code only after I can answer that.'],
      ['Keep the awkward numbers', 'Where data is simulated, I say so. Where my model loses to a simple method, I say that too.'],
      ['Use AI under control', 'One AI writes the code and an AI from another company checks it. That once caught the system proposing more lending when data was missing.']
    ],
    hack: { title: 'The Finnovative Hackathon 2025', text: 'I ran data and operations on the organising team, and am vice head of content at the FESE Club. I wrote the challenge briefs and judging material, cleaned the registration data for sponsors, and built the results dashboard.', stats: [['Over 1,000', 'participants'], ['Over 250', 'teams'], ['Over 20', 'universities']] }
  },
  end: { title: 'Let’s talk about data and fintech', place: 'Ho Chi Minh City. The motifs, Lạc birds and 3D models on this page are all drawn in code.' },
  missing: { title: 'This page does not exist', text: 'The address may have changed.', cta: 'Go to the main page' },
  projects
};
