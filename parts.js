/* the editor's tabs and fields, and the walking figure in the Journey scene */
window.AR_SECTIONS = [
    { key: 'profile', label: 'Profile & resume', kind: 'object',
      help: '<b>To change your resume:</b> upload the new PDF to Google Drive (or anywhere public), set sharing to <b>Anyone with the link</b>, then paste that link in the first box below and press <b>Publish</b>. The floating Resume button and the Contact buttons both use it.',
      fields: [['resumeUrl', 'Resume link (PDF)', 'url', 'Paste the public link to your resume PDF.'], ['resumeTip', 'Speech bubble on the Resume button', 'text', 'Leave empty to hide the bubble.'], ['first', 'First name'], ['last', 'Last name'], ['openTo', 'Status badge', 'text', 'e.g. Open to APM / PM roles. Leave empty to hide.'], ['tagline', 'Small label above your name'], ['intro', 'Intro paragraph', 'textarea'], ['outro1', 'Transition line (white)'], ['outro2', 'Transition line (green)'], ['location', 'Location'], ['email', 'Email'], ['phone', 'Phone number (shown big in Contact)', 'text', 'e.g. +91 90827 17942. Leave empty to hide.'], ['whatsapp', 'WhatsApp number', 'text', 'Digits with country code, no spaces, e.g. 919082717942. Used for the WhatsApp and call-back buttons.'], ['linkedin', 'LinkedIn URL', 'url']] },
    { key: 'journey', label: 'Journey', kind: 'list', noun: 'stop', sumKey: 'title',
      help: 'Each stop is one flying card and one flag on the planet, in order from the start of the ride to the end. The rider walks, then cycles, then rides a motorbike as people scroll.',
      fields: [['flag', 'Flag label (short)', 'text', 'Shown on the planet. One or two words.'], ['when', 'Dates line'], ['title', 'Title'], ['role', 'Role / subtitle'], ['text', 'Description', 'textarea'], ['highlight', 'Make this card green', 'bool']],
      blank: { flag: 'New', when: '[Dates]', title: 'New stop', role: '', text: '', highlight: false } },
    { key: 'projects', label: 'Projects', kind: 'list', noun: 'project', sumKey: 'title',
      help: 'Every project gets its own full scroll scene: the visual tilts flat, the facts flip in one by one, and the buttons appear last.',
      fields: [['status', 'Label above the title', 'text', 'e.g. Built & shipped · Live'], ['title', 'Project name'], ['desc', 'Short description', 'textarea', 'Hidden on phones to keep the scene compact.'], ['facts', 'Facts (one per line: Label | text)', 'lines:k,v', 'e.g. Problem | Salary headlines ignore tax.'], ['links', 'Buttons (one per line: Label | link)', 'lines:label,url', 'The first button is green. e.g. Try it live | https://…'], ['chips', 'Tags (one per line)', 'lines'], ['visual', 'Visual', 'select:chart=Net-worth chart,cover=Colour card with the project name'], ['color', 'Card colour (for the colour-card visual)', 'color']],
      blank: { status: 'Project', title: 'New project', desc: '', facts: [{ k: 'Problem', v: '' }, { k: 'Solution', v: '' }, { k: 'Result', v: '' }], links: [], chips: [], visual: 'cover', color: '#0B5D4B' } },
    { key: 'fellowship', label: 'Fellowship', kind: 'object', then: 'panels',
      help: 'The heading for the sideways-scrolling section. The panels below slide left as people scroll down.',
      fields: [['eyebrow', 'Small label'], ['title', 'Heading (white part)'], ['accent', 'Heading (green part)']] },
    { key: 'panels', label: 'Fellowship panels', kind: 'list', noun: 'panel', sumKey: 'title', hidden: true,
      fields: [['label', 'Small label'], ['title', 'Title'], ['body', 'Text', 'textarea'], ['bars', 'Bars (one per line: Label | percent)', 'lines:label,value', 'Bars fill up as people scroll. e.g. Want to upskill | 89'], ['stats', 'Big numbers (one per line: Number | label)', 'lines:value,label', 'e.g. 60% | Clarity Test completion'], ['linkLabel', 'Button text'], ['linkUrl', 'Button link', 'url'], ['highlight', 'Make this panel green', 'bool']],
      blank: { label: 'New panel', title: '', body: '', stats: [], bars: [], linkLabel: '', linkUrl: '', highlight: false } },
    { key: 'cases', label: 'Case files', kind: 'list', noun: 'case', sumKey: 'title',
      help: 'Each case is a card on the 3D ring. The ring re-spaces itself for however many cards you add. On phones the front card highlights itself and opens with one tap.',
      fields: [['type', 'What is it?', 'text', 'Badge on the card: Case study, Graduation project, Live project, Product teardown…'], ['title', 'Card title'], ['line', 'One-line description on the card'], ['url', 'Opens this link', 'url', 'Leave empty for a “Coming soon” card.'], ['color', 'Card colour', 'color'], ['capTitle', 'Side text: title'], ['desc', 'Side text: description', 'textarea'], ['tags', 'Side text: small tags line']],
      blank: { type: 'Case study', title: 'New case', line: '', capTitle: '', desc: '', tags: 'Case study', url: '', color: '#5B2BD9' } },
    { key: 'certs', label: 'Certifications', kind: 'list', noun: 'certification', sumKey: 'name',
      help: 'Cards deal in one by one as people scroll. Add a link to make a card clickable (for example, the certificate on LinkedIn).',
      fields: [['name', 'Certificate name'], ['issuer', 'Issued by'], ['date', 'Date', 'text', 'e.g. Mar 25'], ['group', 'Group', 'select:Product=Product,Business=Business,Finance=Finance,AI=AI,Other=Other'], ['url', 'Link (optional)', 'url']],
      blank: { name: 'New certification', issuer: '', date: '', group: 'Product', url: '' }, extra: [['certsTitle', 'Section heading']] },
    { key: 'contact', label: 'Contact', kind: 'object',
      help: 'The last scene. The Email, LinkedIn and Resume buttons come from the Profile & resume tab.',
      fields: [['eyebrow', 'Small label'], ['line1', 'Headline line 1'], ['line2', 'Headline line 2 (green)'], ['line3', 'Headline line 3']] }
  ];
window.AR_RIDER = function () {
    return '<div class="rider" aria-hidden="true"><svg viewBox="0 0 90 70" width="100" height="78">' +
      '<ellipse cx="45" cy="69" rx="32" ry="2" fill="rgba(0,0,0,0.55)"></ellipse>' +
      '<g class="v-walk">' +
      '<g class="rg wa2" style="transform-origin:45px 21px"><line x1="45" y1="21" x2="45" y2="35" stroke="#9AA0A6" stroke-width="3" stroke-linecap="round"></line></g>' +
      '<g class="rg wl2" style="transform-origin:45px 40px"><line x1="45" y1="40" x2="45" y2="54" stroke="#9AA0A6" stroke-width="3.5" stroke-linecap="round"></line><g class="rg wk2" style="transform-origin:45px 54px"><line x1="45" y1="54" x2="45" y2="67" stroke="#9AA0A6" stroke-width="3.5" stroke-linecap="round"></line></g></g>' +
      '<rect x="38" y="20" width="5" height="13" rx="2" fill="#7D93FF"></rect>' +
      '<line x1="45" y1="18" x2="45" y2="41" stroke="#D4F25A" stroke-width="5" stroke-linecap="round"></line>' +
      '<g class="rg wl1" style="transform-origin:45px 40px"><line x1="45" y1="40" x2="45" y2="54" stroke="#EDEEEA" stroke-width="3.5" stroke-linecap="round"></line><g class="rg wk1" style="transform-origin:45px 54px"><line x1="45" y1="54" x2="45" y2="67" stroke="#EDEEEA" stroke-width="3.5" stroke-linecap="round"></line></g></g>' +
      '<g class="rg wa1" style="transform-origin:45px 21px"><line x1="45" y1="21" x2="45" y2="35" stroke="#EDEEEA" stroke-width="3" stroke-linecap="round"></line></g>' +
      '<circle cx="45" cy="11" r="5.5" fill="#EDEEEA"></circle></g>' +
      '<g class="v-cycle">' +
      '<circle cx="25" cy="56" r="12" fill="none" stroke="#EDEEEA" stroke-width="2"></circle><circle cx="65" cy="56" r="12" fill="none" stroke="#EDEEEA" stroke-width="2"></circle>' +
      '<g class="rg spin" style="transform-origin:25px 56px"><line x1="25" y1="44" x2="25" y2="68" stroke="#9AA0A6" stroke-width="1"></line><line x1="13" y1="56" x2="37" y2="56" stroke="#9AA0A6" stroke-width="1"></line></g>' +
      '<g class="rg spin" style="transform-origin:65px 56px"><line x1="65" y1="44" x2="65" y2="68" stroke="#9AA0A6" stroke-width="1"></line><line x1="53" y1="56" x2="77" y2="56" stroke="#9AA0A6" stroke-width="1"></line></g>' +
      '<g class="rg cl2" style="transform-origin:31px 32px"><line x1="31" y1="32" x2="41" y2="44" stroke="#9AA0A6" stroke-width="3.5" stroke-linecap="round"></line><g class="rg ck2" style="transform-origin:41px 44px"><line x1="41" y1="44" x2="39" y2="57" stroke="#9AA0A6" stroke-width="3" stroke-linecap="round"></line></g></g>' +
      '<polyline points="25,56 39,56 51,38 33,38 25,56" fill="none" stroke="#7D93FF" stroke-width="2.5" stroke-linejoin="round"></polyline><polyline points="51,38 65,56" fill="none" stroke="#7D93FF" stroke-width="2.5"></polyline>' +
      '<polyline points="33,38 31,32" fill="none" stroke="#EDEEEA" stroke-width="2.5"></polyline><polyline points="51,38 55,29 59,29" fill="none" stroke="#EDEEEA" stroke-width="2" stroke-linecap="round"></polyline>' +
      '<g class="rg crank" style="transform-origin:39px 56px"><line x1="39" y1="50" x2="39" y2="62" stroke="#EDEEEA" stroke-width="2" stroke-linecap="round"></line></g>' +
      '<g class="rg cl1" style="transform-origin:31px 32px"><line x1="31" y1="32" x2="41" y2="44" stroke="#EDEEEA" stroke-width="3.5" stroke-linecap="round"></line><g class="rg ck1" style="transform-origin:41px 44px"><line x1="41" y1="44" x2="39" y2="57" stroke="#EDEEEA" stroke-width="3" stroke-linecap="round"></line></g></g>' +
      '<line x1="31" y1="32" x2="46" y2="20" stroke="#D4F25A" stroke-width="4.5" stroke-linecap="round"></line><line x1="45" y1="22" x2="55" y2="29" stroke="#D4F25A" stroke-width="2.5" stroke-linecap="round"></line>' +
      '<circle cx="49" cy="16" r="4.5" fill="#EDEEEA"></circle></g>' +
      '<g class="v-moto">' +
      '<circle class="puff" style="--k:0" cx="10" cy="54" r="4" fill="#C9CDD2"></circle><circle class="puff" style="--k:1" cx="10" cy="54" r="4" fill="#C9CDD2"></circle><circle class="puff" style="--k:2" cx="10" cy="54" r="4" fill="#C9CDD2"></circle><circle class="puff" style="--k:3" cx="10" cy="54" r="4" fill="#C9CDD2"></circle>' +
      '<line x1="38" y1="57" x2="12" y2="55" stroke="#9AA0A6" stroke-width="3" stroke-linecap="round"></line>' +
      '<circle cx="22" cy="56" r="12" fill="none" stroke="#EDEEEA" stroke-width="3"></circle><circle cx="70" cy="56" r="12" fill="none" stroke="#EDEEEA" stroke-width="3"></circle>' +
      '<g class="rg spinf" style="transform-origin:22px 56px"><line x1="22" y1="45" x2="22" y2="67" stroke="#9AA0A6" stroke-width="1.2"></line><line x1="11" y1="56" x2="33" y2="56" stroke="#9AA0A6" stroke-width="1.2"></line></g>' +
      '<g class="rg spinf" style="transform-origin:70px 56px"><line x1="70" y1="45" x2="70" y2="67" stroke="#9AA0A6" stroke-width="1.2"></line><line x1="59" y1="56" x2="81" y2="56" stroke="#9AA0A6" stroke-width="1.2"></line></g>' +
      '<line x1="22" y1="56" x2="30" y2="48" stroke="#7D93FF" stroke-width="3" stroke-linecap="round"></line>' +
      '<path d="M28 50 L40 41 L58 40 L66 47 L58 52 L38 54 Z" fill="#7D93FF"></path><rect x="40" y="50" width="14" height="8" rx="2" fill="#3A3F45"></rect>' +
      '<line x1="64" y1="42" x2="70" y2="56" stroke="#EDEEEA" stroke-width="2.5"></line><polyline points="62,40 64,32 68,31" fill="none" stroke="#EDEEEA" stroke-width="2" stroke-linecap="round"></polyline>' +
      '<circle cx="67" cy="44" r="2" fill="#FFE58A"></circle>' +
      '<polyline points="44,38 54,46 50,54" fill="none" stroke="#EDEEEA" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"></polyline>' +
      '<line x1="44" y1="38" x2="57" y2="26" stroke="#D4F25A" stroke-width="5" stroke-linecap="round"></line><line x1="56" y1="28" x2="66" y2="32" stroke="#D4F25A" stroke-width="3" stroke-linecap="round"></line>' +
      '<circle cx="60" cy="21" r="6" fill="#D4F25A"></circle><line x1="62" y1="20" x2="66" y2="21.5" stroke="#0B0C0E" stroke-width="2" stroke-linecap="round"></line></g>' +
      '</svg></div>';
  };
