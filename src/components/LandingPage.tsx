import React, { useState } from 'react';
import { Calendar, Users, MapPin, Search, Clock, Tag, Globe, X, Menu } from 'lucide-react';
import { SignInDialog } from './SignInDialog';
import { SignUpDialog } from './SignUpDialog';

export function LandingPage() {
  const [showSignIn, setShowSignIn] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ru'>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ru' : 'en');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const translations = {
    en: {
      home: 'Home',
      upcomingEvents: 'Upcoming Events',
      aboutUs: 'About Us',
      signIn: 'Sign In',
      signUp: 'Sign Up',
      hero: {
        title: 'Discover Technology & Academic Events',
        subtitle: 'Your central hub for finding IT, science, and academic events from across the country',
        description: 'No more scattered Telegram channels. EventHub brings all technology and academic events to one platform.',
        ctaButton: 'Get Started',
      },
      features: {
        title: 'Why Choose EventHub?',
        subtitle: 'Everything you need to discover and manage events',
        items: [
          {
            title: 'Comprehensive Event Discovery',
            description: 'Find all technology and academic events in one place. Filter by IT, Biology, Physics, and more.'
          },
          {
            title: 'Easy Event Management',
            description: 'Event Makers can create detailed announcements with dates, locations, pricing, and participant limits.'
          },
          {
            title: 'Smart Filtering',
            description: 'Search and filter events by category, date, location, and whether they\'re free or paid.'
          },
          {
            title: 'Map Integration',
            description: 'View event locations on interactive maps powered by OpenStreetMap.'
          },
          {
            title: 'Real-time Updates',
            description: 'Stay informed with live updates on event details and participant counts.'
          },
          {
            title: 'Partner Organizations',
            description: 'See which universities, companies, and organizations are behind each event.'
          }
        ]
      },
      howItWorks: {
        title: 'How It Works',
        participant: {
          title: 'For Participants',
          steps: [
            'Sign up and create your account',
            'Browse events by category or search',
            'View detailed event information',
            'Register for events you\'re interested in',
            'Track all your registered events in one dashboard'
          ]
        },
        eventMaker: {
          title: 'For Event Makers',
          steps: [
            'Create your Event Maker account',
            'Post detailed event announcements',
            'Include dates, location, pricing, and limits',
            'Add partner organizations and sponsors',
            'Monitor registrations and participant count'
          ]
        }
      },
      footer: {
        tagline: 'Connecting people with technology and academic events',
        copyright: '© 2024 EventHub. All rights reserved.',
        contact: 'Contact Us',
        privacy: 'Privacy Policy',
        terms: 'Terms of Service'
      }
    },
    ru: {
      home: 'Главная',
      upcomingEvents: 'Предстоящие События',
      aboutUs: 'О Нас',
      signIn: 'Войти',
      signUp: 'Регистрация',
      hero: {
        title: 'Откройте для себя технологические и академические мероприятия',
        subtitle: 'Ваш центральный узел для поиска IT, научных и академических событий со всей страны',
        description: 'Больше никаких разрозненных Telegram-каналов. EventHub собирает все технологические и академические мероприятия на одной платформе.',
        ctaButton: 'Начать',
      },
      features: {
        title: 'Почему EventHub?',
        subtitle: 'Все необходимое для поиска и управления событиями',
        items: [
          {
            title: 'Комплексный поиск событий',
            description: 'Найдите все технологические и академические мероприятия в одном месте. Фильтруйте по IT, биологии, физике и другим категориям.'
          },
          {
            title: 'Простое управление событиями',
            description: 'Организаторы могут создавать подробные объявления с датами, местами, ценами и лимитами участников.'
          },
          {
            title: 'Умная фильтрация',
            description: 'Ищите и фильтруйте события по категории, дате, месту и бесплатности.'
          },
          {
            title: 'Интеграция карт',
            description: 'Просматривайте местоположения событий на интерактивных картах на базе OpenStreetMap.'
          },
          {
            title: 'Обновления в реальном времени',
            description: 'Будьте в курсе с обновлениями деталей событий и количества участников в реальном времени.'
          },
          {
            title: 'Партнерские организации',
            description: 'Узнайте, какие университеты, компании и организации стоят за каждым событием.'
          }
        ]
      },
      howItWorks: {
        title: 'Как это работает',
        participant: {
          title: 'Для участников',
          steps: [
            'Зарегистрируйтесь и создайте учетную запись',
            'Просматривайте события по категориям или поиску',
            'Просматривайте подробную информацию о событиях',
            'Регистрируйтесь на интересующие события',
            'Отслеживайте все ваши события в одной панели'
          ]
        },
        eventMaker: {
          title: 'Для организаторов',
          steps: [
            'Создайте учетную запись организатора',
            'Публикуйте подробные объявления о событиях',
            'Укажите даты, место, цены и лимиты',
            'Добавьте партнерские организации и спонсоров',
            'Отслеживайте регистрации и количество участников'
          ]
        }
      },
      footer: {
        tagline: 'Соединяем людей с технологическими и академическими событиями',
        copyright: '© 2024 EventHub. Все права защищены.',
        contact: 'Связаться с нами',
        privacy: 'Политика конфиденциальности',
        terms: 'Условия использования'
      }
    }
  };

  const t = translations[language];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Calendar className="w-8 h-8 text-blue-600" />
              <span className="text-2xl text-gray-900">EventHub</span>
            </div>

            {/* Desktop Navigation Menu */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#home" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t.home}
              </a>
              <a href="#features" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t.upcomingEvents}
              </a>
              <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors">
                {t.aboutUs}
              </a>
            </div>

            {/* Desktop Action Buttons */}
            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={toggleLanguage}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
                title="Change Language"
              >
                <Globe className="w-5 h-5" />
                <span className="text-sm uppercase">{language}</span>
              </button>
              <button
                onClick={() => setShowSignIn(true)}
                className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                {t.signIn}
              </button>
              <button
                onClick={() => setShowSignUp(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {t.signUp}
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-200">
              <div className="flex flex-col space-y-4">
                <a 
                  href="#home" 
                  onClick={closeMobileMenu}
                  className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2"
                >
                  {t.home}
                </a>
                <a 
                  href="#features" 
                  onClick={closeMobileMenu}
                  className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2"
                >
                  {t.upcomingEvents}
                </a>
                <a 
                  href="#about" 
                  onClick={closeMobileMenu}
                  className="text-gray-700 hover:text-blue-600 transition-colors px-4 py-2"
                >
                  {t.aboutUs}
                </a>
                <div className="flex items-center gap-3 px-4 pt-2 border-t border-gray-200">
                  <button
                    onClick={toggleLanguage}
                    className="flex-1 p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-center gap-2"
                    title="Change Language"
                  >
                    <Globe className="w-5 h-5" />
                    <span className="text-sm uppercase">{language}</span>
                  </button>
                </div>
                <div className="flex flex-col gap-3 px-4">
                  <button
                    onClick={() => {
                      setShowSignIn(true);
                      closeMobileMenu();
                    }}
                    className="w-full px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    {t.signIn}
                  </button>
                  <button
                    onClick={() => {
                      setShowSignUp(true);
                      closeMobileMenu();
                    }}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {t.signUp}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl text-gray-900 mb-6">
              {t.hero.title}
            </h1>
            <p className="text-xl text-gray-600 mb-4">
              {t.hero.subtitle}
            </p>
            <p className="text-gray-600 mb-8">
              {t.hero.description}
            </p>
            <button
              onClick={() => setShowSignUp(true)}
              className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-lg inline-flex items-center gap-2"
            >
              {t.hero.ctaButton}
              <Calendar className="w-5 h-5" />
            </button>
          </div>

          {/* Feature Icons */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
                <Search className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-gray-700">Search Events</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
                <Tag className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-gray-700">Filter by Category</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
                <MapPin className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-gray-700">View on Map</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-gray-700">Register Instantly</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl text-gray-900 mb-4">
              {t.features.title}
            </h2>
            <p className="text-xl text-gray-600">
              {t.features.subtitle}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {t.features.items.map((feature, index) => (
              <div key={index} className="p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  {index === 0 && <Search className="w-6 h-6 text-blue-600" />}
                  {index === 1 && <Calendar className="w-6 h-6 text-blue-600" />}
                  {index === 2 && <Tag className="w-6 h-6 text-blue-600" />}
                  {index === 3 && <MapPin className="w-6 h-6 text-blue-600" />}
                  {index === 4 && <Clock className="w-6 h-6 text-blue-600" />}
                  {index === 5 && <Users className="w-6 h-6 text-blue-600" />}
                </div>
                <h3 className="text-xl text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl text-gray-900 mb-4">
              {t.howItWorks.title}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* For Participants */}
            <div className="bg-white p-8 rounded-xl shadow-md">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-2xl text-gray-900">{t.howItWorks.participant.title}</h3>
              </div>
              <ol className="space-y-4">
                {t.howItWorks.participant.steps.map((step, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center">
                      {index + 1}
                    </span>
                    <p className="text-gray-700 pt-1">{step}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* For Event Makers */}
            <div className="bg-white p-8 rounded-xl shadow-md">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-2xl text-gray-900">{t.howItWorks.eventMaker.title}</h3>
              </div>
              <ol className="space-y-4">
                {t.howItWorks.eventMaker.steps.map((step, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center">
                      {index + 1}
                    </span>
                    <p className="text-gray-700 pt-1">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl text-gray-900 mb-6">
            {t.aboutUs}
          </h2>
          <p className="text-xl text-gray-600 mb-6">
            EventHub was created to solve the problem of technology and academic events being scattered across various Telegram channels. We believe that discovering and participating in events should be simple, organized, and accessible to everyone.
          </p>
          <p className="text-gray-600">
            Our platform brings together event organizers, universities, technology companies, and participants in one unified space. Whether you're looking to attend the latest tech conference, join an academic workshop, or organize your own event, EventHub is here to help.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-8 h-8 text-blue-400" />
                <span className="text-2xl">EventHub</span>
              </div>
              <p className="text-gray-400">
                {t.footer.tagline}
              </p>
            </div>
            <div>
              <h4 className="text-lg mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#home" className="hover:text-blue-400 transition-colors">
                    {t.home}
                  </a>
                </li>
                <li>
                  <a href="#upcoming" className="hover:text-blue-400 transition-colors">
                    {t.upcomingEvents}
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-blue-400 transition-colors">
                    {t.aboutUs}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#contact" className="hover:text-blue-400 transition-colors">
                    {t.footer.contact}
                  </a>
                </li>
                <li>
                  <a href="#privacy" className="hover:text-blue-400 transition-colors">
                    {t.footer.privacy}
                  </a>
                </li>
                <li>
                  <a href="#terms" className="hover:text-blue-400 transition-colors">
                    {t.footer.terms}
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>{t.footer.copyright}</p>
          </div>
        </div>
      </footer>

      {/* Auth Dialogs */}
      {showSignIn && <SignInDialog onClose={() => setShowSignIn(false)} />}
      {showSignUp && <SignUpDialog onClose={() => setShowSignUp(false)} />}
    </div>
  );
}