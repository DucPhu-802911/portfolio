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
  flight: {
    title: 'A flight over seven years of the VN\u2011Index', text: 'The Lạc birds follow the closing price of every session. It rains when the index is below its level two months earlier, and the rice ripens when it is above. Each bolt of lightning is a session that lost 4.5% or more.',
    stops: [
      ['2020-03-24', 'Covid\u201119 brings the low', 'The lowest close of all seven years, during the first wave.'],
      ['2021-11-25', 'Above 1,500 for the first time', 'In 11 months, investors in Vietnam opened over 1.3 million new accounts, more than in the four years before put together.'],
      ['2022-11-15', 'Down 617 points since January', 'A fall of 40%. Trust in corporate bonds broke, and shares bought with borrowed money were sold off by force.'],
      ['2023-09-06', '334 points up from the low', 'The highest close of 2023, almost ten months after the lowest day of 2022.'],
      ['2024-06-13', 'Touching 1,300, then back', 'Only 2 sessions in the whole year closed above 1,300 points.'],
      ['2025-04-03', 'The worst day in seven years', 'The US announced a 46% tariff on Vietnamese goods. By 9 April the index was at 1,094 points; it ended the year at 1,784.'],
      ['2026-05-18', 'The highest peak in seven years', 'From here the index fell 18.5% by 24 December 2026, and the birds turn for home.']
    ]
  },
  end: { title: 'Let’s talk about data and fintech' },
  missing: { title: 'This page does not exist', text: 'The address may have changed.', cta: 'Go to the main page' },
  projects
};
