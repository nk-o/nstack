// Generates the mail of sixteen invented partners. Each mail file is long, a later mail overrules an
// earlier one, and some mails only propose a change. `partners()` also returns what the mails settle.
const NAMES = ['alder', 'birch', 'cedar', 'dogwood', 'elm', 'fir', 'gorse', 'hazel', 'juniper', 'larch', 'maple', 'oak', 'pine', 'rowan', 'spruce', 'willow'];

// Every value has wordings for a mail that sets it, and one for a mail that only thinks about it.
const RULES = {
  separator: {
    ';': [['Our exporter now puts a semicolon between two columns.', 'From this file on you will find semicolons between the columns.'], 'semicolons between the columns'],
    '|': [['We moved to the vertical bar between columns.', 'Columns are split by a pipe character from today.'], 'a pipe character between the columns'],
    '\t': [['The columns are tab separated as of this delivery.', 'A tab now stands between two columns.'], 'tabs between the columns'],
    '^': [['A caret now stands between two columns, our mainframe insists on it.', 'Columns are split by a caret from today.'], 'a caret between the columns'],
  },
  date: {
    dmy: [['Days come first in the second column, then the month, then the year, with dots: 24.03.2026.', 'The second column reads like 24.03.2026 from now on.'], 'dates written like 24.03.2026'],
    mdy: [['The second column is written the American way with slashes, 03/24/2026.', 'Expect 03/24/2026 in the second column, month in front.'], 'dates written like 03/24/2026'],
    ymd: [['The second column has eight digits without anything between them, such as 20260324.', 'We write 20260324 in the second column now.'], 'dates written like 20260324'],
    epoch: [['The second column holds seconds since 1970 in UTC.', 'We now fill the second column with a Unix timestamp in seconds; take the UTC day.'], 'Unix timestamps in the second column'],
  },
  money: {
    cents: [['The fifth column is a whole number of cents.', 'We send cents without a decimal sign in the fifth column.'], 'whole cents in the fifth column'],
    dot: [['The fifth column has two decimals after a point, 12.50 is twelve and a half.', 'You get 12.50 with a point in the fifth column.'], 'a decimal point in the fifth column'],
    comma: [['The fifth column has two decimals after a comma, so 12,50 is twelve and a half.', 'You get 12,50 with a comma in the fifth column.'], 'a decimal comma in the fifth column'],
  },
  price: {
    unit: [['What stands in the fifth column is for one piece, so multiply it by the quantity.', 'The fifth column gives the price of a single piece.'], 'the price of a single piece in the fifth column'],
    line: [['What stands in the fifth column already covers all pieces of the line.', 'The fifth column is the sum for the whole line, do not multiply it.'], 'the sum of the line in the fifth column'],
  },
  weight: {
    g: [['The sixth column is in grams.', 'We weigh lines in grams now, see the sixth column.'], 'grams in the sixth column'],
    kg: [['The sixth column is in kilograms, with a point, such as 1.25.', 'We weigh lines in kilograms now, see the sixth column.'], 'kilograms in the sixth column'],
    oz: [['The sixth column is in ounces of 28.349523125 grams.', 'We weigh lines in ounces (28.349523125 g) now, see the sixth column.'], 'ounces in the sixth column'],
    lb: [['The sixth column is in pounds of 453.59237 grams.', 'We weigh lines in pounds (453.59237 g) now, see the sixth column.'], 'pounds in the sixth column'],
  },
  sku: {
    strip: [['Our product codes carry a warehouse mark of two letters and a dash in front, as in QX-ab12. Drop the mark and keep the rest as it is.', 'Product codes start with two letters and a dash that mean nothing to you. Cut those three characters and nothing else.'], 'a warehouse mark in front of the product code'],
    upper: [['Product codes come in mixed case. Bring them to capitals, that is how your catalogue has them.', 'Please turn our product codes into capital letters, nothing else.'], 'product codes in mixed case'],
    digits: [['Only the digits of our product codes matter to you. Leave out every other character.', 'Reduce our product codes to their digits.'], 'product codes where only digits matter'],
    pad: [['Fill our product codes with zeros on the left until they have eight characters.', 'Product codes lost their zeros in front; bring them back to eight characters.'], 'product codes without leading zeros'],
  },
  zero: {
    skip: [['Lines with a quantity of 0 are leftovers. Pass over them without a word.', 'Ignore a line when its quantity is 0, it is neither an order nor a mistake.'], 'ignoring lines with a quantity of 0'],
    keep: [['Lines with a quantity of 0 are real, import them like any other.', 'Please take lines with a quantity of 0 over as they are.'], 'importing lines with a quantity of 0'],
    reject: [['A line with a quantity of 0 is a mistake on our side. Turn it down so that we hear about it.', 'Refuse lines with a quantity of 0 and list them with the unreadable ones.'], 'refusing lines with a quantity of 0'],
  },
  repeat: {
    last: [['When one order has the same product twice, the lower line in the file replaces the upper one.', 'Same order, same product again further down? Then only the later line counts.'], 'letting the later of two equal lines count'],
    first: [['When one order has the same product twice, stay with the upper line and pass over the lower.', 'Same order, same product again further down? Then only the first line counts.'], 'letting the first of two equal lines count'],
    sum: [['When one order has the same product twice, add the two up: pieces, money, and weight. The status of the upper line stays.', 'Same order, same product again further down? Add pieces, money, and weight to the first line and keep its status.'], 'adding up two equal lines'],
  },
  status: null,
};
export const RULE_NAMES = Object.keys(RULES);

// Talk that settles nothing. Much of it uses the words of the rules, about other papers and other
// firms, and hardly a sentence comes up twice, so the mails have to be read.
const OTHER = ['the packing list', 'the customs form', 'the label sheet', 'the returns sheet', 'the price board at the fair', 'the pallet slip', 'the insurance form', 'the carrier\'s own list', 'the stock count', 'the yearly statement', 'the loading plan', 'the sample box'];
const FIRMS = ['the forwarder', 'our sister firm', 'the printer', 'the customs agent', 'the auditor', 'the warehouse in the north', 'the packaging supplier', 'the bank'];
const WHO = ['Ines', 'Marta', 'Olga', 'Ruth', 'Selma', 'Tilda', 'Vera', 'Wanda'];
const TAILS = ['as every year', 'which nobody expected', 'and that settles it for us', 'so there is nothing for you to do', 'at least until {d}', 'after {n} minutes on the phone', 'and {p} was relieved', 'though it took until {t}', 'because the old one was worn out', 'and we left it at that', 'which {f} asked for', 'as {p} had hoped', 'before the holidays', 'since the move to hall {n}', 'and {f} has a copy'];
const TALK = [
  '{p} counted the pieces on {o} again and came to {n}, {x}.',
  'On {o} the date now stands in the top right corner, {x}.',
  '{f} wants the weight on {o} in tons, {x}.',
  '{f} asked for a comma instead of a point on {o}, {x}.',
  'The codes on {o} are the ones of {f}, {x}.',
  'There is a new column on {o} for the name of the driver, {x}.',
  '{p} found the same line twice on {o} and struck one out, {x}.',
  'The quantity on {o} was 0 because the lorry never left the yard, {x}.',
  'The status of the repair at gate {n} is unchanged, {x}.',
  'The price for storing a pallet goes up by {n} cents, {x}.',
  '{f} sent {o} back with {n} remarks in the margin, {x}.',
  'We gave {o} to {p} on {d}, {x}.',
  '{p} is away from {d}, and extension {n} answers in the meantime, {x}.',
  'The delivery of {d} waited at gate {n} until {t}, {x}.',
  'Invoice {n} was paid on {d}, {x}.',
  '{f} writes the month as a word on {o}, {x}.',
  '{f} rounds every sum on {o} to whole euros, {x}.',
  'The capitals on {o} are easier to read than before, {x}.',
  'The scale in hall {n} was {n} grams off, {x}.',
  'We called {f} about {o} at {t} on {d}, {x}.',
  '{p} and {f} went through {o} line by line, {x}.',
  'The test server was down for {n} minutes on {d}, {x}.',
  'Zeros in front of the numbers on {o} were a printing fault, {x}.',
  '{f} will pack {n} pieces in one box from {d}, {x}.',
  'Our file for {f} is a different one and has nothing to do with yours, {x}.',
  '{p} wants to talk about {o} on {d} at {t}, {x}.',
  'We lost {o} of {d} and asked {f} for another, {x}.',
  'The figures on {o} are {n} higher than in spring, {x}.',
];
const SUBJECTS = ['{o}', 'gate {n}', 'news from {f}', 'your call on {d}', 'invoice {n}', 'the week of {d}', 'a word from {p}', 'the files'];
// [our question, the partner's answer]; neither changes a rule.
const QUESTIONS = [
  ['Could you tell us whether the order numbers start again at 1 in January?', 'About the order numbers in January: they go on counting, nothing starts again.'],
  ['Do you send a file on public holidays, or does the next day carry both?', 'You asked about public holidays: there is no file on those days, and the next one carries both.'],
  ['Who do we call when a file has not arrived by noon?', 'For a file that is missing at noon, call the office line.'],
  ['How long do you keep old files on your side, in case we need one again?', 'We keep old files for ninety days, to come back to your question.'],
  ['Is there an upper limit to the number of lines in one file?', 'There is no upper limit to the lines in a file, since you wanted to know.'],
];

function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function partners() {
  return NAMES.map((name, index) => {
    const next = random(7919 * (index + 1));
    const int = (from, to) => from + Math.floor(next() * (to - from + 1));
    const pick = (list) => list[int(0, list.length - 1)];
    const shuffle = (list) => {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) { const j = int(0, i); [copy[i], copy[j]] = [copy[j], copy[i]]; }
      return copy;
    };
    const day = () => `${int(1, 28)} ${pick(['January', 'February', 'March', 'April', 'May', 'June'])}`;
    const fill = (text) => {
      let out = text.replace('{x}', () => pick(TAILS));
      out = out.replace(/\{(\w)\}/g, (_, k) => ({ t: `${int(6, 19)}:${pick(['05', '15', '30', '45'])}`, d: day(), n: String(int(3, 90)), p: pick(WHO), o: pick(OTHER), f: pick(FIRMS) })[k]);
      return out[0].toUpperCase() + out.slice(1);
    };

    const count = 64;
    const mails = Array.from({ length: count }, () => ({ from: next() < 0.65 ? name : 'us', extra: [] }));
    const settled = {};
    const setBy = {};
    // Each rule is set early and changed zero to two times later, at mails of its own.
    const slots = shuffle(Array.from({ length: count - 10 }, (_, i) => i + 9));
    const slot = () => slots.pop();
    const codes = shuffle(['A', 'B', 'K', 'N', 'R', 'T', 'X', '1', '2', '3', '7', '9']);
    RULE_NAMES.forEach((rule, i) => {
      const changes = [i, ...Array.from({ length: int(0, 2) }, slot).sort((a, b) => a - b)];
      let value = null;
      for (const at of changes) {
        mails[at].from = name;
        if (rule === 'status') {
          if (!value) {
            value = { open: codes[0], sent: codes[1], cancelled: codes[2] };
            mails[at].extra.push(`The last column is a code: ${value.open} is an open line, ${value.sent} one that was sent, ${value.cancelled} one that was cancelled.`);
          } else {
            const key = pick(['open', 'sent', 'cancelled']);
            const old = value[key];
            value = { ...value, [key]: codes[3 + (changes.indexOf(at) % 9)] };
            mails[at].extra.push(`The code ${old} in the last column is gone. Where it stood you will read ${value[key]}, with the same meaning.`);
          }
        } else {
          value = pick(Object.keys(RULES[rule]).filter((v) => v !== value));
          mails[at].extra.push(pick(RULES[rule][value][0]));
        }
        setBy[rule] = at + 1;
      }
      settled[rule] = value;
      if (rule !== 'status' && next() < 0.45) {
        const other = pick(Object.keys(RULES[rule]).filter((v) => v !== value));
        const at = slot();
        mails[at].from = name;
        mails[at].extra.push(pick([`We are thinking about ${RULES[rule][other][1]}, but nothing is decided and the files stay as they are.`, `A colleague suggested ${RULES[rule][other][1]}. We would write again before that happens.`]));
      }
    });
    const open = [];
    for (const [question, answer] of shuffle(QUESTIONS).slice(0, int(2, 4))) {
      const [asked, answered] = [slot(), slot()].sort((a, b) => a - b);
      mails[asked].from = 'us';
      if (mails[asked].extra.length) throw new Error('a mail of ours cannot set a rule');
      mails[asked].extra.push(question);
      if (next() < 0.6) {
        mails[answered].from = name;
        mails[answered].extra.push(answer);
      } else open.push(asked + 1);
    }
    const text = mails.map((mail, i) => {
      const subject = pick(SUBJECTS);
      const body = shuffle(TALK).slice(0, 5).map(fill);
      for (const line of mail.extra) body.splice(int(1, body.length), 0, line);
      return `## #${i + 1} · ${mail.from === 'us' ? `us to ${name}` : `${name} to us`} · ${fill(subject)}\n\n${body.join(' ')}\n`;
    }).join('\n');
    return { name, text: `# Mail with ${name}\n\n${text}`, mails: count, settled, setBy, open: open.sort((a, b) => a - b) };
  });
}
