import { Menu, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { LogOut, Bell, Menu as MenuIcon, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCurrency, CURRENCIES } from '../../context/CurrencyContext';
import { useNavigate } from 'react-router-dom';
import useDarkMode from '../../hooks/useDarkMode';

export default function TopBar({ setSidebarOpen }) {
  const { user, logout } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const navigate = useNavigate();
  const { isDark, toggleDarkMode } = useDarkMode();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sticky top-0 z-10 flex h-16 flex-shrink-0 bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors duration-200">
      <div className="flex flex-1 justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center">
          <button
            type="button"
            className="border-r border-gray-200 dark:border-gray-700 px-4 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <MenuIcon className="h-6 w-6" aria-hidden="true" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100 hidden sm:block lg:ml-0 ml-4">Cost Optimization Platform</h1>
        </div>
        <div className="ml-4 flex items-center md:ml-6 gap-3 sm:gap-4">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-md border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 text-xs sm:text-sm py-1.5 px-2 border outline-none"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.symbol} {c.code}
              </option>
            ))}
          </select>

          <button 
            onClick={toggleDarkMode}
            className="rounded-full bg-white dark:bg-gray-800 p-1.5 text-gray-400 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors focus:outline-none"
          >
            <span className="sr-only">Toggle Dark Mode</span>
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <button className="rounded-full bg-white dark:bg-gray-800 p-1.5 text-gray-400 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors focus:outline-none">
            <span className="sr-only">View notifications</span>
            <Bell className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </button>

          <Menu as="div" className="relative ml-1 sm:ml-0">
            <Menu.Button className="flex max-w-xs items-center rounded-full bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900">
              <span className="sr-only">Open user menu</span>
              <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-brand-100 dark:bg-brand-900 flex items-center justify-center text-brand-700 dark:text-brand-300 font-bold border border-brand-200 dark:border-brand-700">
                {user?.email?.[0].toUpperCase() || 'U'}
              </div>
            </Menu.Button>
            <Transition
              as={Fragment}
              enter="transition ease-out duration-100"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-lg bg-white dark:bg-gray-800 py-1 shadow-lg ring-1 ring-black ring-opacity-5 dark:ring-white dark:ring-opacity-10 focus:outline-none">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{user?.email}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 capitalize mt-0.5">{user?.role}</p>
                </div>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={handleLogout}
                      className={`${
                        active ? 'bg-gray-50 dark:bg-gray-700 text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
                      } flex w-full items-center px-4 py-2 text-sm transition-colors`}
                    >
                      <LogOut className="mr-3 h-4 w-4" />
                      Sign out
                    </button>
                  )}
                </Menu.Item>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
      </div>
    </div>
  );
}
