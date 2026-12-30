// Feature content follows the app membership comparison. Store checkout remains
// the authority for regional pricing and availability. Local is available on iOS.
const editions = [
  {
    id: 'local', name: 'SpiceStrong Local', eyebrow: 'Your phone. Your pace.',
    description: 'An offline-first toolkit for training, cooking and tracking, with one-time lifetime access.',
    price: '$19.99', cadence: 'one-time purchase', note: 'Free to download; one-time Lifetime Access unlock. No recurring subscription.',
    features: [
      ['Train your way', 'Workout packages + custom workouts', 'Choose a plan or create a workout using your saved Home, Gym or Body weight setup.'],
      ['Train your way', '588 exercise demonstrations', 'Bundled exercise videos stay available offline.'],
      ['Train your way', 'Guided workout sessions', 'Warm-ups, strength exercises, cool-downs, sets, reps and rest timers.'],
      ['Train your way', 'Apple Watch workouts', 'Use the Watch as a phone controller, or run a prepared workout independently. Apple Watch requires iPhone.'],
      ['Train your way', 'Create workouts on your Watch', 'Choose duration, setup and one or more focus areas from saved workout choices. Sync results back through your phone.'],
      ['Train your way', 'Full-motion video demos on your Watch', 'Follow bundled exercise video demos during independent sessions. Initial iPhone setup and syncing of workout choices are required.'],
      ['Cook + track', 'Recipes + guided cooking', 'Ingredient checklists, serving options and step-by-step instructions with cooking timers.'],
      ['Cook + track', 'Your offline recipe collection', 'Download the shared recipe library and its available images once, then cook offline.'],
      ['Cook + track', 'Manual Cal Tracker', 'Save food entries, portions, calories and macros without AI logging.'],
      ['Cook + track', 'Saved foods + personal recipes', 'Keep your own food entries and recipes on your device.'],
      ['See your progress', 'Workout + nutrition history', 'Review your logged sessions, calories and macros.'],
      ['See your progress', 'Goals + body measurements', 'Keep fitness targets, measurements and progress records together.'],
      ['See your progress', 'Optional health connection', 'View supported readings from your platform health service, subject to device support and permission.'],
      ['Made for offline', 'On-device storage', 'Your Local records stay on your device; the Watch exchanges workout data through the phone.'],
      ['Made for offline', 'Refresh only what changed', 'Optional internet-based recipe and workout-library updates download new or changed content.'],
      ['Made for offline', 'Offline everyday use', 'Everyday use works offline after the content you need is installed. Initial recipe downloads and optional refreshes need internet.'],
    ],
  },
  {
    id: 'core', name: 'SpiceStrong Core', eyebrow: 'The essentials, paid once.',
    description: 'Workout and nutrition essentials in the regular SpiceStrong app, without a recurring Core fee.',
    price: '$39.99', cadence: 'one-time purchase', note: 'Core access. AI features are excluded.',
    features: [
      ['Train with a plan', 'Your workout packages', 'Customize your schedule, equipment, sets and reps.'],
      ['Train with a plan', 'Guided workouts + demos', 'Exercise demonstrations, warm-ups, set logging and rest timers without the Free guided-workout limit.'],
      ['Train with a plan', 'Phone + Apple Watch workouts', 'Use your phone or companion Watch app, including prepared Watch workout creation. Apple Watch requires iPhone.'],
      ['Train with a plan', 'Independent Watch sessions + video demos', 'After initial phone setup and choice sync, create a workout on your Watch, follow bundled video demonstrations and save results without your phone nearby.'],
      ['Food essentials', 'Recipes + guided cooking', 'Browse the existing recipe library, check ingredients and follow serving options and cooking timers.'],
      ['Food essentials', 'Manual Cal Tracker', 'Log food, portions, calories and macros without the Free tracking-day limit.'],
      ['Food essentials', 'Food database search', 'Search foods by name and log their available nutrition. Internet required for online searches.'],
      ['Food essentials', 'Saved foods + manual recipes', 'Keep reusable food entries and create your own recipes manually.'],
      ['Your progress', 'Workout + nutrition history', 'Review saved food logs and workout progress over time.'],
      ['Your progress', 'Goals + measurements', 'Track fitness targets and your recorded measurements.'],
      ['Your progress', 'Optional health connection', 'Connect Apple Health or Health Connect for supported, permitted readings.'],
      ['Your account', 'Cloud backup', 'Supported account-synced records; body-progress photos remain local.'],
      ['Your account', 'Account recovery', 'Sign in on a replacement phone to recover supported synced records.'],
      ['Your account', 'iPhone + Android login', 'Use the same account across platforms. Purchases and management remain subject to the original store.'],
      ['A clear boundary', 'No AI tools', 'AI recipes, AI scans, voice AI logging, automated meal plans, social imports and AI assessments are excluded.'],
    ],
  },
  {
    id: 'pro', name: 'SpiceStrong Pro', eyebrow: 'More ideas. More possibilities.',
    description: 'The regular SpiceStrong experience with AI-powered food, planning and analysis tools.',
    price: '$9.99', cadence: 'per month', annual: '$59.99 per year', note: 'Choose monthly or annual. Auto-renews until cancelled.',
    features: [
      ['Training essentials', 'Workouts that fit your week', 'Workout packages, custom scheduling and your saved equipment, sets and reps.'],
      ['Training essentials', 'Guidance for every exercise', 'Exercise demos, warm-ups, set logging and rest timers.'],
      ['Training essentials', 'Phone + Apple Watch workouts', 'Train from your phone or companion Watch, with prepared Watch workout creation. Apple Watch requires iPhone.'],
      ['Training essentials', 'Independent Watch sessions + video demos', 'After initial phone setup and choice sync, create a workout on your Watch, follow bundled video demonstrations and save results without your phone nearby.'],
      ['Make food work for you', 'AI recipe creation', 'Turn ingredients and preferences into recipes for guided cooking.'],
      ['Make food work for you', 'Automated meal planning', 'Build meal plans around calorie and macro targets, with recipes and grocery lists.'],
      ['Make food work for you', 'Photo + voice food logging', 'Capture a meal or describe what you ate to estimate nutrition and add it to Cal Tracker.'],
      ['Make food work for you', 'Labels, menus + eating out', 'Scan nutrition labels and menus, and explore choices with Eat Out Smart.'],
      ['Make food work for you', 'Import recipes you discover', 'Save supported social recipe links for guided cooking.'],
      ['Make food work for you', 'Nutrition IQ + food insights', 'Explore protein ratings and ingredient analysis for more context.'],
      ['Everyday tracking', 'Recipes + guided cooking', 'Ingredient checklists, serving choices, cooking steps and timers.'],
      ['Everyday tracking', 'Cal Tracker + food search', 'Log food, calories and macros and reuse saved entries.'],
      ['See your progress', 'Nutrition + training progress', 'Review your logged food, workout history, goals and measurements.'],
      ['See your progress', 'Body composition estimates', 'AI body scan estimates alongside recorded measurements. Results are estimates, not measurements.'],
      ['See your progress', 'Available health readings', 'Connect Apple Health or Health Connect. Coverage depends on device, source records and permissions.'],
      ['Your account', 'Cloud backup', 'Supported synced history; body-scan and progress photos are not cloud-backed.'],
      ['Your account', 'Account recovery', 'Recover supported synced records when signing in on a replacement phone.'],
      ['Your account', 'iPhone + Android login', 'Use the same account across platforms; manage purchases through their original store.'],
    ],
  },
];

const section = document.createElement('section');
section.id = 'plans';
section.className = 'edition-section';
section.setAttribute('aria-labelledby', 'plans-heading');
section.innerHTML = `<div class="container"><div class="edition-heading"><span class="edition-kicker">CHOOSE YOUR SPICESTRONG</span><h2 id="plans-heading">One routine.<br><span class="gradient-text">Three ways to make it yours.</span></h2><p>Stay local, pay once for the essentials, or add the AI tools. Explore what fits you.</p></div><div class="edition-grid"></div><p class="edition-disclaimer">US pricing shown; availability and final regional prices are confirmed in the app stores. Local is separately available on the App Store, with a one-time Lifetime Access in-app purchase. Google Play availability is coming soon for Local. Pro subscriptions renew automatically unless cancelled. AI results are estimates, and usage limits may apply.</p></div>`;
const grid = section.querySelector('.edition-grid');
for (const edition of editions) {
  const article = document.createElement('article');
  article.className = `edition-card edition-${edition.id}`;
  article.setAttribute('aria-labelledby', `${edition.id}-heading`);
  article.innerHTML = `<header class="edition-card-head"><span class="edition-tag">${edition.eyebrow}</span><h3 id="${edition.id}-heading">${edition.name}</h3><p>${edition.description}</p><div class="edition-price">${edition.price}<span>${edition.cadence}</span></div><div class="edition-annual">${edition.annual || 'Pay once. Keep your routine.'}</div><p class="edition-price-note">${edition.note}</p></header><details class="edition-features"><summary>Included features</summary><div class="edition-feature-content"><ul class="edition-feature-list"></ul></div></details><footer class="edition-card-footer">${edition.id === 'local' ? '<span class="edition-store-status">Available on the App Store</span><a class="edition-store" href="https://apps.apple.com/us/app/spicestrong-local/id6852047064">Download on the App Store <span aria-hidden="true">→</span></a><button class="edition-store" type="button" disabled>Google Play <span>Coming soon</span></button>' : '<span class="edition-store-status">Available in the SpiceStrong app</span><a class="edition-store" href="https://apps.apple.com/us/app/spicestrong/id6760333811">Download on the App Store <span aria-hidden="true">↗</span></a><a class="edition-store" href="https://play.google.com/store/apps/details?id=com.spicestrong.app">Get it on Google Play <span aria-hidden="true">↗</span></a>'}</footer>`;
  const list = article.querySelector('ul');
  let group;
  for (const [category, title, detail] of edition.features) {
    const li = document.createElement('li');
    if (category !== group) {
      const label = document.createElement('p'); label.className = 'edition-feature-group'; label.textContent = category; li.append(label); group = category;
    }
    const row = document.createElement('div'); row.className = 'edition-feature-row';
    const icon = document.createElement('span'); icon.className = 'edition-feature-icon'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = '✓';
    const copy = document.createElement('div');
    const heading = document.createElement('h4'); heading.textContent = title;
    const text = document.createElement('p'); text.textContent = detail;
    copy.append(heading, text); row.append(icon, copy); li.append(row); list.append(li);
  }
  grid.append(article);

}
// Insert before the existing feature tour while preserving all other sections.
const tour = document.getElementById('download');
if (tour) tour.before(section); else document.querySelector('footer').before(section);
