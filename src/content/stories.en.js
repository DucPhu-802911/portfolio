// The three stories in English. Every figure comes from the documentation in that project's repository.
export default {
  'neoviet-360': {
    name: 'NeoViet 360', lede: 'A digital bank for individuals and small shops.',
    intro: 'Check balances, send money and see where the month went. Balances are simulated. Accounts, ledger and database run for real.',
    key: 'Each bamboo is one spending category in the sample data, each joint one month. The longer the joint, the more was spent.',
    alt: 'NeoViet 360 on a laptop and a phone',
    beats: [
      ['See where the money goes on opening the app', 'The home screen keeps only the balance, recent transactions and the most common tasks. Everything else is one tap away.'],
      ['Shops collect money with a QR code', 'The owner creates a code, the customer scans it, and the system matches the payment to the right order.'],
      ['Food is the budget that breaks most often', 'Across 99,201 sample transactions, users went over their food budget in 74% of user-months. I proposed an early warning at 80% of the budget.']
    ],
    facts: ['Specification, design and build', 'JavaScript, Node.js, PostgreSQL, Go, Python', 'Live, with simulated money'],
    panels: [
      [
        { p: 'A customer holds up a "transfer successful" screen. The shop is busy. The owner has to open a banking app, work out which payment belongs to whom, and only then hand over the order. At closing time, everything is reconciled by hand.' },
        { p: 'Individuals have a different problem. Their money sits in several accounts and currencies, so a simple question becomes hard to answer: where did this month’s money go?' },
        { cmp: [['Search a banking app for each payment', 'The order turns to "paid" when the money arrives'], ['Reconcile by hand at closing time', 'A summary is ready, with unknown payments set aside'], ['Learn at month end that you overspent', 'See now whether you are ahead of or behind last month']] },
        { fig: 'nvd1', alt: 'NeoViet 360 home screen: total balance, recent transactions, accounts', cap: 'Home screen: balance, recent transactions and accounts. The amounts are simulated.' }
      ],
      [
        { p: 'I wrote requirements per user, each with the conditions that make it done.' },
        { stories: [
          ['As a shop owner, I want to know whether a customer has paid in full, so I can hand over the order without opening my banking app.', ['Underpaid, overpaid and wrong-reference payments each have their own status', 'If the bank reports a payment twice, the ledger records it once']],
          ['As a user, I want to send money without fear of paying twice, even on a bad connection.', ['Submitting the same order twice moves the money once', 'Debits and credits are equal in every entry']],
          ['As a cardholder, I want a warning when something looks odd, but I am the one who decides.', ['AI may only propose freezing a card', 'The proposal waits for the account owner and never runs by itself']]
        ] },
        { h: 'Left out on purpose' },
        { p: 'NeoViet never holds anyone’s money. Payments go straight from the customer to the shop’s account, and the app only tracks and records them. Holding money for other people is a different business that needs its own licence.' },
        { fig: 'nvd4', alt: 'Collection screen: create a QR code and see recent requests', cap: 'Collection screen: create a code on the left, follow each request on the right.' }
      ],
      [
        { flow: ['Customer scans the QR code', 'Money reaches the shop’s account', 'The system is notified', 'Matched to the order', 'Posted to the ledger'] },
        { h: 'Four things that happen when money arrives' },
        { p: 'An order is 50,000 dong, but customers do not always pay exactly that. The ledger has to balance every time.' },
        { table: { head: ['Customer pays', 'Revenue', 'The rest'], rows: [['Exactly 50,000', '50,000', 'Order complete'], ['Too little, 30,000', '30,000', 'Order marked underpaid'], ['Too much, 65,000', '50,000', '15,000 recorded as owed to the customer'], ['Unknown code, 40,000', '0', '40,000 held until someone reviews it']] } },
        { h: 'Main choices' },
        { why: [
          ['Separate recording money from analysing it', 'Two areas in one PostgreSQL database. A heavy report cannot slow down a transfer.', 'Analytical data runs one step behind the transactions.'],
          ['Record events together with the money', 'The payment and the message about it share one database transaction. If the receiver is down, the message is sent later and never lost.', 'The receiver may see a message twice, so it has to ignore repeats.'],
          ['Write a card network simulator in Go', 'I needed to test declines, timeouts and reversals under the ISO 8583 standard.', 'It is not a real card network, so it says nothing about real-world speed.']
        ] }
      ],
      [
        { h: 'Catching card fraud' },
        { p: 'I scored the model on Sparkov, a public dataset, because its answers were not written by me. A review team can check only 25 transactions a day. How much fraud do they catch?' },
        { bars: 'Share of fraud caught when checking 25 transactions a day', unit: '%', rows: [['Rule based on amount', 38.1], ['Looking for unusual points', 52.9], ['Model trained on past cases', 95, 1]] },
        { h: 'From a number to a proposal' },
        { table: { head: ['What the sample data shows', 'What to do about it'], rows: [['Users went over their food budget in 74% of user-months', 'Warn at 80%, not after the limit is gone'], ['Weekend days cost 24.9% more than weekdays', 'Remind people of their limit on Friday afternoon'], ['Holiday and Tết months cost 32.2% more', 'A Tết pocket that saves by itself from September']] } },
        { h: 'The AI assistant' },
        { p: 'I asked 24 test questions about banking rules, and 23 found the right article in the very first result. Three attempts to damage data or exceed permissions were all blocked before reaching the AI.' },
        { fig: 'nvd2', alt: 'Spending analysis by category', cap: 'Analysis: where the money went, compared with last month.' }
      ],
      [
        { list: ['Balances and payments in the demo are simulated. No bank stands behind it.', 'The spending data is generated by a program. The findings show how I analyse, not facts about Vietnamese consumers.', 'Sparkov simulates American cards with clear patterns, so 95% is higher than real life would allow.', 'The app runs on free plans, so the first visit can be slow.'] },
        { h: 'If I did it again' },
        { p: 'I would use React and TypeScript from the start. Plain JavaScript worked well for a few screens, but every new screen made it harder to keep things consistent.' }
      ]
    ]
  },
  'vn-market-risk': {
    name: 'VN Market Risk', lede: 'Which stocks should a securities firm lend less against this morning?',
    intro: 'Every afternoon the system refreshes prices for 711 stocks on HOSE and HNX, then proposes where to cut lending, with reasons.',
    key: (d, empty) => `The drum face shows 100 stocks on ${d}, one gold stroke each. Five rings run from tier A inside to tier E outside.${empty.length ? ` No stock was in tier ${empty.join(', ')} that day.` : ''}`,
    alt: 'VN Market Risk on a laptop',
    beats: [
      ['The system proposes, people decide', 'An analyst reads the reason behind each proposal, the head of margin approves, and every step is recorded.'],
      ['One tier per stock, from A to E', '100 large stocks are scored on 6 indicators. Each day’s score uses only what was known on that day.'],
      ['If the market fell again as it did in 2022', 'Replaying the 2022–2023 fall on 5,000 simulated loan accounts: about 2,500 of them would have to add money.']
    ],
    facts: ['Requirements, data, design and build', 'Python, FastAPI, React, Databricks, PostgreSQL, Power BI', 'Live, refreshed every trading day'],
    panels: [
      [
        { p: 'Securities firms lend clients money to buy stocks and hold those same stocks as collateral. The worst case is a price stuck at its daily floor with no buyers. The firm wants to sell to recover the loan, and cannot.' },
        { p: 'Every morning the risk team has to answer three questions:' },
        { list: ['Which stocks should we lend less against, or stop lending against?', 'Which clients are about to be asked for more money?', 'Which stocks might the exchange ban from margin lending next quarter?'] },
        { cmp: [['Follow more than 700 stocks in a spreadsheet', 'A short list to review, with reasons'], ['Decide on the feeling of whoever is on duty', 'Two people: one proposes, one approves'], ['Hard to tell who changed what', 'A log that can be added to but never edited']] },
        { fig: 'vn1', alt: "Today's Risk screen with 13 proposals to cut lending", cap: 'The opening screen on 24 December 2026: 13 proposals to cut lending, waiting for a person.' }
      ],
      [
        { p: 'My requirements document starts with the people who will use the product and the decision each of them has to make.' },
        { people: [['Risk committee', 'Which stocks are riskiest, and how much to lend'], ['Brokerage operations', 'How many clients must add money if the market falls'], ['Desk analysts', 'A market brief before the opening'], ['Quantitative researchers', 'Whether the score holds up on past data'], ['Data engineers', 'Whether today’s data arrived in full']] },
        { stories: [
          ['As head of margin, I want to approve each proposal, so that only an approved list goes into use.', ['Nobody can approve their own proposals', 'A stock the exchange has banned always gets 0%']],
          ['As a model reviewer, I want to be sure the system never looks into the future.', ['An automated test deliberately changes later prices', 'Today’s score must not move']],
          ['As a reader of the morning brief, I want to trust every number in it.', ['If the AI writes a number that is not in the data, the whole text is rejected', 'A template written without AI is used instead']]
        ] },
        { h: 'A bug worth remembering' },
        { p: 'In an early version, missing data made the system propose more lending. It surfaced when I had an AI from another company review the code. A new rule followed: when evidence is missing, every proposal to lend more is blocked.' }
      ],
      [
        { flow: ['HOSE and HNX prices', 'Quality checks', 'Scoring and forecasts', 'Proposals with reasons', 'A person approves'] },
        { h: 'Check the data first, build the model second' },
        { p: 'Forecasting the next ban list needs many past lists. I gave a whole phase to finding out whether they could be obtained, with a condition: fewer than 8 quarters, and the plan changes. I got 34 quarters for HNX and 20 for HOSE.' },
        { p: 'The HOSE lists are scanned images. I used text recognition to turn them into tables, and every row keeps a link to the original notice.' },
        { h: 'Bad data goes to one side' },
        { p: 'The price store holds more than 1.1 million rows for 711 stocks since 2020. Rows that make no sense move to a quarantine table with a reason. A missing price is never filled with the next day’s price.' },
        { h: 'Main choices' },
        { why: [
          ['The website reads files computed in advance', 'The data changes once a day, so pages open at once without asking a database.', 'No prices during the session.'],
          ['GitHub Actions runs everything each afternoon', 'It is free and sits next to the code, with no server to look after.', 'With dozens of dependent steps, Airflow would be the better tool.'],
          ['Databricks works in three layers: raw, clean, ready', 'When a mistake turns up, everything can be recomputed from the raw layer.', 'The free plan can stop at any time, so the website has to work without it.']
        ] },
        { fig: 'vn2', alt: 'Risk ranking of 100 stocks', cap: 'The ranking: score, tier, suggested lending ratio and main reason for each stock.' }
      ],
      [
        { h: 'Forecasting the next ban list' },
        { p: 'Each quarter the model picks the 20 most worrying stocks on each exchange. On average about 4 of them are then banned, 6 times better than picking at random. The list catches 42.5% of all newly banned stocks.' },
        { h: 'The risk score: better than chance, worse than a simple method' },
        { bars: 'How often each method finds stocks about to crash, compared with random picks', unit: '×', rows: [['Volatility alone', 2.35], ['My 6-indicator score', 2.12, 1], ['Random picks', 1]] },
        { p: 'I keep this result visible in the product itself. The reason my score loses: 40% of its weight is on liquidity, while the test only measures whether the price falls hard.' },
        { p: 'I kept the liquidity part because of stocks like HGM. Its price barely moves, so it looks very safe, yet nobody traded it in 53.5% of sessions. To a lender, a stock that cannot be sold is as dangerous as one that is falling.' },
        { h: 'Fifteen delisted stocks' },
        { p: 'In the last 60 sessions before delisting, these stocks sat in tier D or E 93.3% of the time.' },
        { fig: 'vn4', alt: 'Stress test screen with three scenarios', cap: 'Stress test: three scenarios on 5,000 simulated accounts.' }
      ],
      [
        { list: ['The 5,000 loan accounts are simulated. No securities firm uses the system.', 'For the ban list forecast, a simple regression does as well as my more elaborate process.', 'Prices come from public sources, fit for research only. A real deployment would need licensed data.', 'This is a decision support tool, not investment advice.'] },
        { h: 'Next step' },
        { p: 'Measure a second target based on liquidity, such as the number of sessions in which a stock cannot be sold, for a fairer comparison between the score and volatility.' }
      ]
    ]
  },
  'roundtrip-aml': {
    name: 'RoundTrip AML', lede: 'Money leaves account A. Six hours later it is back in A.',
    intro: 'The system looks for loops like that one in 5,078,345 transactions simulated by IBM.',
    key: 'The 63 Lạc birds are the 63 three-step loops it found: out of A, through B, through C and back to A.',
    alt: 'RoundTrip AML on a laptop',
    beats: [
      ['The most suspicious case comes first', 'Each loop gets a risk score from 0 to 100, based only on what was known at that moment.'],
      ['Investigators see the reason at once', 'Each case has a map of the money, every factor behind the score, and a place to record the decision. NeoViet 360 sends its transactions here too.'],
      ['Check 250 alerts a day, catch almost half', 'On two days the model had never seen, the top 500 alerts held 443 of the 956 laundering transactions.']
    ],
    facts: ['Business analysis, data, models and build', 'Python, PySpark, dbt, DuckDB, LightGBM, FastAPI, React', 'Live, on simulated data'],
    panels: [
      [
        { p: 'Banks must find and report transactions that look like money laundering. Millions go through each day, and a review team can look closely at a few hundred. Too many false alarms tire people out, and real cases slip past.' },
        { p: 'Launderers do not move one huge sum either. They use methods that are harder to see:' },
        { people: [['Round trips', 'Money passes through two or three accounts and returns to its owner'], ['Splitting', 'One account pays many different people in a single day'], ['Go-betweens', 'An account receives from many places and sends it straight on']] },
        { p: 'So my question was never "how accurate is the model". It was: out of the few hundred cases people can check each day, how do we make as many as possible count?' },
        { cmp: [['Filter by large amounts', 'Filter by the path the money takes'], ['A long list in no order', 'The most suspicious case on top'], ['A score nobody can explain', 'Each alert states its reasons in words']] },
        { fig: 'aml1', alt: 'RoundTrip AML main screen with the riskiest loop', cap: 'The investigation desk: the loop with the highest score sits at the top.' }
      ],
      [
        { stories: [
          ['As an investigator, I want to know why a transaction was flagged, so I can write my report without guessing.', ['Each transaction has up to three reasons in plain words', 'Reasons come from the model itself, not from an AI writing afterwards']],
          ['As head of compliance, I want to know how many reviewers I need.', ['Change the number of cases per day and the number caught changes at once', 'Results show money as well as case counts']],
          ['As a connected bank, I want to send a transaction and get a score back immediately.', ['Sending the same transaction again never creates a second case', 'Unknown currencies are refused, not converted by guesswork']]
        ] },
        { h: 'Only the past' },
        { p: 'A loop can only be known once it has closed. My first version also counted loops that happened later, which is looking into the future. I changed it to count only loops closed in the previous 7 days, and the result improved: of the top 200 cases, 182 are real laundering, up from 175.' },
        { fig: 'aml2', alt: 'Details of one loop: map, score factors, decision', cap: 'One case in detail: the path of the money, why the score is high, and the decision.' }
      ],
      [
        { flow: ['5,078,345 raw transactions', 'Six cleaning layers', '4,034,373 transactions', 'Rules and model', 'Investigation queue'] },
        { h: 'The step that deleted nothing mattered most' },
        { p: 'One table writes a bank code as "010", the other as "10". Without removing the leading zero, not one of 515,088 accounts can be matched, and nothing reports an error.' },
        { h: 'Two detectors side by side' },
        { p: 'Three sets of rules look for the three methods above and need no labelled answers. A LightGBM model scores each transaction on 70 features, all taken from the past. Counterparties are also checked against the OFAC and United Nations sanctions lists, refreshed daily.' },
        { h: 'Main choices' },
        { why: [
          ['PySpark for the heavy part', 'Finding loops means joining a table of four million rows to itself two or three times. Spark spreads that over every core.', 'Harder to debug than pandas, and too much for small data.'],
          ['DuckDB for serving', 'Users only read about 3 MB of computed results. DuckDB runs inside the program, with no separate server.', 'It does not suit many people writing at once. I would use PostgreSQL then.'],
          ['dbt for the transformations', 'Anyone who knows SQL can read them, and 38 tests guard the data after each run.', 'One more tool to learn and maintain.']
        ] }
      ],
      [
        { p: 'I tested on the last two days of the dataset, which the model had never seen: 862,792 transactions, 956 of them laundering.' },
        { bars: 'Share of laundering caught when checking 250 alerts a day', unit: '%', rows: [['Pick the largest transactions', 0.4], ['Model that only counts counterparties', 14.2], ['Model with 70 features', 46.3, 1]] },
        { p: 'Of those alerts, 88.6% are real laundering according to the answers. Investigators rarely waste time on a false one.' },
        { h: 'One rule is not enough' },
        { p: 'Round trips alone catch 5.1% of laundering transactions. Adding rules for splitting and go-betweens raises that to 14.2% without lowering the hit rate. Together the three are 23 times better than picking by amount.' },
        { fig: 'aml3', alt: 'Alert queue and capacity simulator', cap: 'Capacity simulator: change the number of cases per day and see how many are caught.' }
      ],
      [
        { list: ['The data is simulated by IBM and comes with answers. A real bank never has answers this complete.', 'On another dataset with less laundering, at the same 250 alerts a day, the share caught falls from 46% to 22%.', 'The round trip rule fully matches only 6 of 54 labelled round trips, because many are longer than three steps.', 'The API runs on a free plan. After a quiet spell, the first request can take about half a minute.'] },
        { h: 'In a real bank' },
        { p: 'The first job would be to retrain on that bank’s own data. In the simulation most dirty money uses a single payment channel, and that pattern will certainly not hold in real life.' }
      ]
    ]
  }
};
