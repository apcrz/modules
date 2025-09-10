'use client';

import Link from 'next/link';
import { FaHome, FaCog } from 'react-icons/fa';

export const Sidebar = () => {
   return (
      <aside className="w-64 h-screen bg-base-200 border-r border-base-300 flex flex-col">
         <a href="/" className="btn btn-ghost normal-case text-3xl font-bold tracking-wide">
            Módulos
         </a>

         <ul className="menu flex-1 px-2">
            <li>
               <Link href="#">
                  <FaHome className="text-lg" />
                  <span>Módulos</span>
               </Link>
            </li>
            <li>
               <Link href="/config">
                  <FaCog className="text-lg" />
                  <span>Configurações</span>
               </Link>
            </li>
         </ul>
      </aside>
   );
};
