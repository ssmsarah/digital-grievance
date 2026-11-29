/**
 * All interface text, English and Nepali. Keys are used as t('key') across the prototype.
 * Microcopy rules: sentence case, verb-first buttons, no "please", no "successfully".
 */
export const EN = {
  'common.close': 'Close', 'common.cancel': 'Cancel', 'common.retry': 'Try again', 'common.dismiss': 'Dismiss',
  'common.skip': 'Skip to main content', 'common.view_all': 'View all',
  'brand.gov': 'Government of Nepal', 'brand.admin': 'Admin panel',

  'nav.main': 'Main menu', 'nav.overview': 'Overview', 'nav.cases': 'All cases', 'nav.escalations': 'Escalations',
  'nav.departments': 'Departments', 'nav.reports': 'Reports', 'nav.content': 'Notices and jobs', 'nav.audit': 'Audit log',
  'nav.settings': 'Settings', 'nav.live_site': 'Open live site',

  'header.language': 'Language', 'header.open_menu': 'Open menu', 'header.search_label': 'Search cases',
  'header.search_placeholder': 'Search by case ID, name or phone', 'header.notifications': 'Notifications',
  'header.view_all_cases': 'View all cases', 'header.profile': 'Profile menu', 'header.admin_name': 'Administrator', 'header.sign_out': 'Sign out',
  'notif.n1': 'Case escalated: no reply within the service time', 'notif.n2': 'New urgent case received', 'notif.n3': 'Citizen replied on a case in progress',

  'status.pending': 'Pending', 'status.in_progress': 'In progress', 'status.resolved': 'Resolved', 'status.closed': 'Closed',
  'priority.urgent': 'Urgent', 'priority.high': 'High', 'priority.medium': 'Medium', 'priority.low': 'Low',
  'badge.escalated': 'Escalated',

  'sla.done': 'Done',
  'sla.left_dh': '{d}d {h}h left', 'sla.left_hm': '{h}h {m}m left', 'sla.left_m': '{m}m left',
  'sla.over_dh': 'Overdue {d}d {h}h', 'sla.over_hm': 'Overdue {h}h {m}m', 'sla.over_m': 'Overdue {m}m',

  'table.select_row': 'Select case {id}', 'table.select_all': 'Select all on this page', 'table.pagination': 'Pagination',
  'table.showing': 'Showing {from}–{to} of {total}', 'table.prev': 'Previous page', 'table.next': 'Next page',

  'chart.view_chart': 'View chart', 'chart.view_table': 'View as table', 'chart.category': 'Category', 'chart.date': 'Date',
  'chart.legend': 'Legend', 'chart.received': 'Received', 'chart.resolved': 'Resolved', 'chart.cases': 'cases',
  'chart.tooltip_bar': '{label}: {n} {unit} ({pct}%)',
  'chart.trend_summary': 'Line chart of daily {a} and {b} cases over the last {days} days.',

  'state.loading': 'Loading', 'state.error.title': 'Could not load this page',
  'state.error.body': 'Check your connection and try again.',
  'state.forbidden.title': 'You do not have access to this page',
  'state.forbidden.body': 'This page needs extra permission. Ask the administrator if you need access.',
  'state.forbidden.action': 'Back to overview',

  'timeline.internal': 'Only admins see this',
  'tl.received': 'Case received', 'tl.filed': 'Filed through the citizen portal.', 'tl.in_progress': 'Moved to in progress',
  'tl.pending': 'Moved to pending', 'tl.reply': 'Reply sent to citizen', 'tl.note': 'Internal note', 'tl.resolved': 'Marked resolved',
  'tl.closed': 'Closed', 'tl.routed': 'Routed to {dept}', 'tl.escalated': 'Escalated', 'tl.reopened': 'Reopened',

  'overview.title': 'Overview', 'overview.subtitle': 'Cases and service times over the last 30 days.',
  'overview.empty.title': 'No cases yet', 'overview.empty.body': 'Complaints show up here as citizens file them.',
  'overview.attention': 'Needs attention', 'overview.attention.empty.title': 'Nothing needs attention',
  'overview.attention.empty.body': 'No overdue, escalated or urgent cases right now.',
  'overview.by_category': 'Cases by category', 'overview.trend': 'Received and resolved cases, last 30 days',
  'metric.new_today': 'New today', 'metric.new_today.hint': 'Filed since midnight',
  'metric.in_progress': 'In progress', 'metric.in_progress.hint': 'Being worked on now',
  'metric.overdue': 'Overdue service time', 'metric.overdue.hint': 'Past the service time',
  'metric.resolved_rate': 'Resolved rate', 'metric.resolved_rate.hint': '{n} of {total} resolved or closed',

  'queue.subtitle': 'Filter, sort and act on every complaint.', 'queue.export': 'Export CSV', 'queue.tabs': 'Case status',
  'queue.filters': 'Filter cases', 'queue.filters_btn': 'Filters', 'queue.search': 'Search', 'queue.clear': 'Clear filters',
  'queue.empty.title': 'No cases yet', 'queue.empty.body': 'Complaints show up here as citizens file them.',
  'queue.empty.filtered.title': 'No cases match', 'queue.empty.filtered.body': 'Try a different filter, or clear them all.',
  'tab.all': 'All', 'tab.pending': 'New', 'tab.in_progress': 'In progress', 'tab.overdue': 'Overdue', 'tab.escalated': 'Escalated',
  'tab.resolved': 'Resolved', 'tab.closed': 'Closed',
  'col.id': 'ID', 'col.subject': 'Subject', 'col.category': 'Category', 'col.department': 'Department', 'col.priority': 'Priority',
  'col.status': 'Status', 'col.sla': 'Service time',
  'loc.short': '{district}, ward {ward}', 'loc.long': '{district} district, ward {ward}',
  'filter.all': 'All', 'filter.date': 'Filed', 'filter.any_time': 'Any time', 'filter.today': 'Today', 'filter.7d': 'Last 7 days',
  'filter.30d': 'Last 30 days', 'filter.district': 'District', 'filter.ward': 'Ward',

  'bulk.region': 'Bulk actions', 'bulk.selected': '{n} selected', 'bulk.route': 'Route to department', 'bulk.status': 'Change status',
  'bulk.clear': 'Clear selection', 'bulk.route.title': 'Route {n} cases', 'bulk.route.confirm': 'Route cases',
  'bulk.status.title': 'Change status of {n} cases', 'bulk.status.confirm': 'Change status',
  'bulk.note': 'Note (optional)', 'bulk.note.hint': 'Added to each case history.',
  'bulk.close.title': 'Close {n} cases?', 'bulk.close.body': 'Citizens are told their cases are closed. You can reopen each case later.',
  'bulk.close.confirm': 'Close cases',

  'toast.exported': 'Exported {n} cases to CSV.', 'toast.routed': 'Routed {n} to {dept}.', 'toast.status_changed': 'Changed {n} to {status}.',
  'toast.reply_sent': 'Reply sent to the citizen.', 'toast.note_saved': 'Internal note saved.', 'toast.escalated': 'Case escalated.',
  'toast.closed_resolved': 'Case closed as resolved.', 'toast.closed_noaction': 'Case closed with no action.', 'toast.reopened': 'Case reopened.',

  'detail.back': 'All cases', 'detail.notfound.title': 'Case not found', 'detail.notfound.body': 'The ID may be wrong, or the case was removed.',
  'detail.complaint': 'Complaint', 'detail.location': 'Location', 'detail.filed': 'Filed', 'detail.due': 'Service time ends',
  'detail.citizen': 'Citizen', 'detail.attachments': 'Attachments', 'detail.attachments.none': 'No files attached.', 'detail.history': 'History',
  'detail.composer': 'Message type', 'detail.tab.reply': 'Reply to citizen', 'detail.tab.note': 'Internal note',
  'detail.composer.reply': 'Message to the citizen', 'detail.composer.note': 'Note for admins', 'detail.composer.required': 'Write a message first.',
  'detail.reply.closed': 'Reopen this case to reply to the citizen. Internal notes stay available.',
  'detail.reply.hint': 'Your first reply moves this case to in progress.',
  'detail.send': 'Send reply', 'detail.save_note': 'Save note', 'detail.actions': 'Actions', 'detail.reassign': 'Reassign department',
  'detail.escalate': 'Escalate case', 'detail.escalated_already': 'Already escalated', 'detail.escalate.title': 'Escalate this case?',
  'detail.escalate.body': 'The case is flagged red for urgent attention. You can still reply and update it.',
  'detail.close': 'Close case', 'detail.close.title': 'Close this case?', 'detail.close.body': 'The citizen is told the case is closed. You can reopen it later.',
  'detail.close.outcome': 'Outcome', 'detail.close.resolved': 'Resolved', 'detail.close.noaction': 'Closed, no action needed',
  'detail.reopen': 'Reopen case', 'detail.reopen.title': 'Reopen this case?', 'detail.reopen.body': 'The case returns to in progress and the citizen is told.',
  'detail.sla': 'Service time', 'detail.sla.target': 'Target: {h} hours from filing.',

  'coming.title': 'Planned for a later round', 'coming.body': '{name} is not part of this prototype yet.',
  'ds.title': 'Design system', 'ds.subtitle': 'Colours, type, spacing and every reusable component.',
};

export const NE = {
  'common.close': 'बन्द गर्नुहोस्', 'common.cancel': 'रद्द गर्नुहोस्', 'common.retry': 'फेरि प्रयास गर्नुहोस्', 'common.dismiss': 'हटाउनुहोस्',
  'common.skip': 'मुख्य सामग्रीमा जानुहोस्', 'common.view_all': 'सबै हेर्नुहोस्',
  'brand.gov': 'नेपाल सरकार', 'brand.admin': 'प्रशासक प्यानल',

  'nav.main': 'मुख्य मेनु', 'nav.overview': 'सारांश', 'nav.cases': 'सबै उजुरी', 'nav.escalations': 'माथिल्लो तहमा पठाइएका',
  'nav.departments': 'विभागहरू', 'nav.reports': 'प्रतिवेदन', 'nav.content': 'सूचना तथा रोजगारी', 'nav.audit': 'लेखा परीक्षण लग',
  'nav.settings': 'सेटिङ', 'nav.live_site': 'लाइभ साइट खोल्नुहोस्',

  'header.language': 'भाषा', 'header.open_menu': 'मेनु खोल्नुहोस्', 'header.search_label': 'उजुरी खोज्नुहोस्',
  'header.search_placeholder': 'उजुरी नम्बर, नाम वा फोनबाट खोज्नुहोस्', 'header.notifications': 'सूचनाहरू',
  'header.view_all_cases': 'सबै उजुरी हेर्नुहोस्', 'header.profile': 'प्रोफाइल मेनु', 'header.admin_name': 'प्रशासक', 'header.sign_out': 'बाहिर निस्कनुहोस्',
  'notif.n1': 'सेवा समयभित्र जवाफ नआएकाले उजुरी माथिल्लो तहमा पठाइयो', 'notif.n2': 'नयाँ अत्यावश्यक उजुरी प्राप्त भयो', 'notif.n3': 'प्रक्रियामा रहेको उजुरीमा नागरिकले जवाफ दिए',

  'status.pending': 'प्रतीक्षामा', 'status.in_progress': 'प्रक्रियामा', 'status.resolved': 'समाधान भयो', 'status.closed': 'बन्द',
  'priority.urgent': 'अत्यावश्यक', 'priority.high': 'उच्च', 'priority.medium': 'मध्यम', 'priority.low': 'न्यून',
  'badge.escalated': 'माथिल्लो तहमा',

  'sla.done': 'सम्पन्न',
  'sla.left_dh': '{d} दिन {h} घण्टा बाँकी', 'sla.left_hm': '{h} घण्टा {m} मिनेट बाँकी', 'sla.left_m': '{m} मिनेट बाँकी',
  'sla.over_dh': '{d} दिन {h} घण्टा ढिला', 'sla.over_hm': '{h} घण्टा {m} मिनेट ढिला', 'sla.over_m': '{m} मिनेट ढिला',

  'table.select_row': 'उजुरी {id} छान्नुहोस्', 'table.select_all': 'यो पृष्ठका सबै छान्नुहोस्', 'table.pagination': 'पृष्ठ सूची',
  'table.showing': '{total} मध्ये {from}–{to} देखाइँदै', 'table.prev': 'अघिल्लो पृष्ठ', 'table.next': 'अर्को पृष्ठ',

  'chart.view_chart': 'चार्ट हेर्नुहोस्', 'chart.view_table': 'तालिकामा हेर्नुहोस्', 'chart.category': 'वर्ग', 'chart.date': 'मिति',
  'chart.legend': 'सङ्केत', 'chart.received': 'प्राप्त', 'chart.resolved': 'समाधान', 'chart.cases': 'उजुरी',
  'chart.tooltip_bar': '{label}: {n} {unit} ({pct}%)',
  'chart.trend_summary': 'पछिल्लो {days} दिनमा दैनिक {a} र {b} उजुरीको रेखा चार्ट।',

  'state.loading': 'लोड हुँदैछ', 'state.error.title': 'यो पृष्ठ लोड हुन सकेन',
  'state.error.body': 'इन्टरनेट जडान जाँचेर फेरि प्रयास गर्नुहोस्।',
  'state.forbidden.title': 'तपाईंलाई यो पृष्ठ हेर्ने अनुमति छैन',
  'state.forbidden.body': 'यो पृष्ठ हेर्न थप अनुमति चाहिन्छ। पहुँच चाहिएमा प्रशासकसँग सोध्नुहोस्।',
  'state.forbidden.action': 'सारांशमा फर्कनुहोस्',

  'timeline.internal': 'प्रशासकले मात्र देख्छन्',
  'tl.received': 'उजुरी प्राप्त भयो', 'tl.filed': 'नागरिक पोर्टलबाट दर्ता गरियो।', 'tl.in_progress': 'प्रक्रियामा सारियो',
  'tl.pending': 'प्रतीक्षामा सारियो', 'tl.reply': 'नागरिकलाई जवाफ पठाइयो', 'tl.note': 'आन्तरिक टिप्पणी', 'tl.resolved': 'समाधान भएको चिन्ह लगाइयो',
  'tl.closed': 'बन्द गरियो', 'tl.routed': '{dept} मा पठाइयो', 'tl.escalated': 'माथिल्लो तहमा पठाइयो', 'tl.reopened': 'फेरि खोलियो',

  'overview.title': 'सारांश', 'overview.subtitle': 'पछिल्लो ३० दिनका उजुरी र सेवा समय।',
  'overview.empty.title': 'अहिलेसम्म कुनै उजुरी छैन', 'overview.empty.body': 'नागरिकले उजुरी दर्ता गरेपछि यहाँ देखिन्छ।',
  'overview.attention': 'ध्यान दिनुपर्ने', 'overview.attention.empty.title': 'ध्यान दिनुपर्ने केही छैन',
  'overview.attention.empty.body': 'अहिले ढिला, माथिल्लो तहमा पठाइएका वा अत्यावश्यक उजुरी छैनन्।',
  'overview.by_category': 'वर्ग अनुसार उजुरी', 'overview.trend': 'प्राप्त र समाधान भएका उजुरी, पछिल्लो ३० दिन',
  'metric.new_today': 'आजका नयाँ', 'metric.new_today.hint': 'मध्यरातपछि दर्ता भएका',
  'metric.in_progress': 'प्रक्रियामा', 'metric.in_progress.hint': 'अहिले काम भइरहेका',
  'metric.overdue': 'सेवा समय नाघेका', 'metric.overdue.hint': 'तोकिएको समय बितिसकेका',
  'metric.resolved_rate': 'समाधान दर', 'metric.resolved_rate.hint': '{total} मध्ये {n} समाधान वा बन्द',

  'queue.subtitle': 'सबै उजुरी छान्नुहोस्, क्रमबद्ध गर्नुहोस् र कारबाही गर्नुहोस्।', 'queue.export': 'CSV निर्यात गर्नुहोस्', 'queue.tabs': 'उजुरीको अवस्था',
  'queue.filters': 'उजुरी फिल्टर गर्नुहोस्', 'queue.filters_btn': 'फिल्टर', 'queue.search': 'खोज्नुहोस्', 'queue.clear': 'फिल्टर हटाउनुहोस्',
  'queue.empty.title': 'अहिलेसम्म कुनै उजुरी छैन', 'queue.empty.body': 'नागरिकले उजुरी दर्ता गरेपछि यहाँ देखिन्छ।',
  'queue.empty.filtered.title': 'मिल्ने उजुरी भेटिएन', 'queue.empty.filtered.body': 'अर्को फिल्टर प्रयोग गर्नुहोस् वा सबै हटाउनुहोस्।',
  'tab.all': 'सबै', 'tab.pending': 'नयाँ', 'tab.in_progress': 'प्रक्रियामा', 'tab.overdue': 'ढिला', 'tab.escalated': 'माथिल्लो तहमा',
  'tab.resolved': 'समाधान', 'tab.closed': 'बन्द',
  'col.id': 'नम्बर', 'col.subject': 'विषय', 'col.category': 'वर्ग', 'col.department': 'विभाग', 'col.priority': 'प्राथमिकता',
  'col.status': 'अवस्था', 'col.sla': 'सेवा समय',
  'loc.short': '{district}, वडा {ward}', 'loc.long': '{district} जिल्ला, वडा {ward}',
  'filter.all': 'सबै', 'filter.date': 'दर्ता मिति', 'filter.any_time': 'कुनै पनि समय', 'filter.today': 'आज', 'filter.7d': 'पछिल्लो ७ दिन',
  'filter.30d': 'पछिल्लो ३० दिन', 'filter.district': 'जिल्ला', 'filter.ward': 'वडा',

  'bulk.region': 'सामूहिक कारबाही', 'bulk.selected': '{n} छानिए', 'bulk.route': 'विभागमा पठाउनुहोस्', 'bulk.status': 'अवस्था बदल्नुहोस्',
  'bulk.clear': 'छनोट हटाउनुहोस्', 'bulk.route.title': '{n} उजुरी पठाउनुहोस्', 'bulk.route.confirm': 'उजुरी पठाउनुहोस्',
  'bulk.status.title': '{n} उजुरीको अवस्था बदल्नुहोस्', 'bulk.status.confirm': 'अवस्था बदल्नुहोस्',
  'bulk.note': 'टिप्पणी (ऐच्छिक)', 'bulk.note.hint': 'प्रत्येक उजुरीको इतिहासमा थपिन्छ।',
  'bulk.close.title': '{n} उजुरी बन्द गर्ने?', 'bulk.close.body': 'नागरिकलाई उजुरी बन्द भएको जानकारी जान्छ। पछि प्रत्येक उजुरी फेरि खोल्न सकिन्छ।',
  'bulk.close.confirm': 'उजुरी बन्द गर्नुहोस्',

  'toast.exported': '{n} उजुरी CSV मा निर्यात भयो।', 'toast.routed': '{n} उजुरी {dept} मा पठाइयो।', 'toast.status_changed': '{n} उजुरी "{status}" मा सारियो।',
  'toast.reply_sent': 'नागरिकलाई जवाफ पठाइयो।', 'toast.note_saved': 'आन्तरिक टिप्पणी सुरक्षित भयो।', 'toast.escalated': 'उजुरी माथिल्लो तहमा पठाइयो।',
  'toast.closed_resolved': 'उजुरी समाधान भएर बन्द भयो।', 'toast.closed_noaction': 'उजुरी कारबाहीबिना बन्द भयो।', 'toast.reopened': 'उजुरी फेरि खोलियो।',

  'detail.back': 'सबै उजुरी', 'detail.notfound.title': 'उजुरी भेटिएन', 'detail.notfound.body': 'नम्बर गलत हुन सक्छ, वा उजुरी हटाइएको हुन सक्छ।',
  'detail.complaint': 'उजुरी', 'detail.location': 'स्थान', 'detail.filed': 'दर्ता भएको', 'detail.due': 'सेवा समय सकिने',
  'detail.citizen': 'नागरिक', 'detail.attachments': 'संलग्न फाइल', 'detail.attachments.none': 'कुनै फाइल संलग्न छैन।', 'detail.history': 'इतिहास',
  'detail.composer': 'सन्देशको प्रकार', 'detail.tab.reply': 'नागरिकलाई जवाफ', 'detail.tab.note': 'आन्तरिक टिप्पणी',
  'detail.composer.reply': 'नागरिकलाई सन्देश', 'detail.composer.note': 'प्रशासकका लागि टिप्पणी', 'detail.composer.required': 'पहिले सन्देश लेख्नुहोस्।',
  'detail.reply.closed': 'नागरिकलाई जवाफ दिन उजुरी फेरि खोल्नुहोस्। आन्तरिक टिप्पणी लेख्न मिल्छ।',
  'detail.reply.hint': 'पहिलो जवाफ पठाएपछि उजुरी प्रक्रियामा सर्छ।',
  'detail.send': 'जवाफ पठाउनुहोस्', 'detail.save_note': 'टिप्पणी सुरक्षित गर्नुहोस्', 'detail.actions': 'कारबाही', 'detail.reassign': 'विभाग बदल्नुहोस्',
  'detail.escalate': 'माथिल्लो तहमा पठाउनुहोस्', 'detail.escalated_already': 'पहिले नै पठाइएको', 'detail.escalate.title': 'यो उजुरी माथिल्लो तहमा पठाउने?',
  'detail.escalate.body': 'उजुरीमा रातो चिन्ह लाग्छ र तुरुन्त ध्यान दिइन्छ। तपाईं अझै जवाफ दिन र अद्यावधिक गर्न सक्नुहुन्छ।',
  'detail.close': 'उजुरी बन्द गर्नुहोस्', 'detail.close.title': 'यो उजुरी बन्द गर्ने?', 'detail.close.body': 'नागरिकलाई उजुरी बन्द भएको जानकारी जान्छ। पछि फेरि खोल्न सकिन्छ।',
  'detail.close.outcome': 'नतिजा', 'detail.close.resolved': 'समाधान भयो', 'detail.close.noaction': 'बन्द, कुनै कारबाही आवश्यक छैन',
  'detail.reopen': 'उजुरी फेरि खोल्नुहोस्', 'detail.reopen.title': 'यो उजुरी फेरि खोल्ने?', 'detail.reopen.body': 'उजुरी प्रक्रियामा फर्कन्छ र नागरिकलाई जानकारी जान्छ।',
  'detail.sla': 'सेवा समय', 'detail.sla.target': 'लक्ष्य: दर्ता भएको {h} घण्टाभित्र।',

  'coming.title': 'अर्को चरणमा आउँछ', 'coming.body': '{name} अहिले यो नमुनामा समावेश छैन।',
  'ds.title': 'डिजाइन प्रणाली', 'ds.subtitle': 'रङ, अक्षर, खाली ठाउँ र हरेक पुनःप्रयोग हुने भाग।',
};
