// The app's sections in the order the party asked for ("The Main Menu
// (Navigator) of the Mobile App"). Used by the side menu and the Home tiles.
// Post types must match POST_TYPES in Gp-backend/src/models/Post.js.

const posts = (type, title) => ({ screen: 'PostList', params: { type, title } });

export const SECTIONS = [
  { id: 'about', title: 'Aam Loeg Itehad', icon: 'flag-outline', tint: '#EAF4EE', ...posts('about', 'Aam Loeg Itehad') },
  {
    id: 'vision',
    title: 'Vision, Mission & Objectives',
    icon: 'eye-outline',
    tint: '#E0F2FE',
    ...posts('vision', 'Vision, Mission & Objectives'),
  },
  {
    id: 'constitution',
    title: 'The Constitution & Manifesto',
    icon: 'file-document-outline',
    tint: '#F1F5F9',
    ...posts('constitution', 'Constitution & Manifesto'),
  },
  {
    id: 'leadership',
    title: 'The Leadership',
    icon: 'account-tie-outline',
    tint: '#F7EFD9',
    ...posts('leadership', 'The Leadership'),
  },
  { id: 'campaigns', title: 'Campaigns', icon: 'bullhorn-outline', tint: '#EDE9FE', ...posts('campaign', 'Campaigns') },
  { id: 'movements', title: 'Movements', icon: 'account-group-outline', tint: '#FFE4E6', ...posts('movement', 'Movements') },
  {
    id: 'programs',
    title: 'Programs & Projects',
    icon: 'briefcase-outline',
    tint: '#DCFCE7',
    ...posts('program', 'Programs & Projects'),
  },
  { id: 'events', title: 'Events & Activities', icon: 'calendar-month-outline', tint: '#FFE4E6', screen: 'EventList' },
  {
    id: 'news',
    title: 'News & Stories',
    icon: 'newspaper-variant-outline',
    tint: '#E0F2FE',
    screen: 'TabbedList',
    params: {
      title: 'News & Stories',
      tabs: [
        { label: 'News', source: 'news' },
        { label: 'Reports', type: 'report' },
        { label: 'Interviews', type: 'interview' },
      ],
    },
  },
  {
    id: 'articles',
    title: 'Articles & the Blog',
    icon: 'post-outline',
    tint: '#FEF3C7',
    screen: 'TabbedList',
    params: {
      title: 'Articles & the Blog',
      tabs: [
        { label: 'Articles', type: 'article' },
        { label: 'Blog', type: 'blog' },
      ],
    },
  },
  {
    id: 'infobase',
    title: 'The Information Base',
    icon: 'book-open-variant',
    tint: '#CFFAFE',
    ...posts('infobase', 'The Information Base'),
  },
  { id: 'votes', title: 'Votes & Surveys', icon: 'poll', tint: '#F7EFD9', screen: 'PollList' },
  { id: 'media', title: 'Media', icon: 'play-box-multiple-outline', tint: '#FEE2E2', screen: 'PressList' },
  {
    id: 'support',
    title: 'Support Us',
    icon: 'hand-heart-outline',
    tint: '#DCFCE7',
    screen: 'ContentPage',
    // Admins can replace this text by publishing a page with the slug "support-us".
    params: {
      slug: 'support-us',
      fallbackTitle: 'Support Us',
      fallbackBody:
        'Thank you for your interest in supporting Aam Loeg Itehad.\n\nTo volunteer or offer your help, please send us a message and our team will get back to you.',
      action: { label: 'CONTACT US', screen: 'Contact' },
    },
  },
  { id: 'contact', title: 'Contact Us', icon: 'email-outline', tint: '#EDE9FE', screen: 'Contact' },
];
