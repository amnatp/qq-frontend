
  import { useNavigate } from "react-router-dom";
  import { useState } from "react";

  const WICE_COLORS = {
    primary: "#005BAC",
    accent: "#00AEEF",
    background: "#F4F7FB",
    siderBg: "#1A2233",
    siderText: "#B0B7C3",
    white: "#fff",
  };

  const menuItems = [
    {
      key: "home",
      label: "Home",
      url: "/",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7m-9 2v8m4-8v8m5 0a2 2 0 002-2V7a2 2 0 00-2-2h-3.586a1 1 0 00-.707.293l-5.414 5.414a1 1 0 00-.293.707V19a2 2 0 002 2h5.586a1 1 0 00.707-.293l5.414-5.414a1 1 0 00.293-.707V7a2 2 0 00-2-2h-3.586a1 1 0 00-.707.293l-5.414 5.414a1 1 0 00-.293.707V19a2 2 0 002 2z" /></svg>
      )
    },
    {
      key: "forms",
      label: "Forms",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
      ),
      children: [
        { key: "sea-export", label: "Sea Export", url: "/sea-export" },
        { key: "sea-import", label: "Sea Import", url: "/sea-import" },
        { key: "sea-triangle", label: "Sea Triangle", url: "/sea-triangle" },
        { key: "air-export", label: "Air Export", url: "/air-export" },
        { key: "air-import", label: "Air Import", url: "/air-import" },
        { key: "air-triangle", label: "Air Triangle", url: "/air-triangle" },
      ]
    },
    {
      key: "quotations",
      label: "Quotations",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h10M7 16h10M3 8h.01M3 12h.01M3 16h.01" /></svg>
      ),
      children: [
        { key: "sea-export-list", label: "Sea Export", url: "/sea-export-list" },
        { key: "sea-import-list", label: "Sea Import", url: "/sea-import-list" },
        { key: "sea-triangle-list", label: "Sea Triangle", url: "/sea-triangle-list" },
        { key: "air-export-list", label: "Air Export", url: "/air-export-list" },
        { key: "air-import-list", label: "Air Import", url: "/air-import-list" },
        { key: "air-triangle-list", label: "Air Triangle", url: "/air-triangle-list" },
      ]
    },
    {
      key: "profile",
      label: "Profile",
      url: "/profile",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 15c2.485 0 4.797.657 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
      )
    },
    {
      key: "logout",
      label: "Logout",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1" /></svg>
      )
    },
  ];

  const Sidebar = ({ isOpen, onClose }) => {
    const [selectedKey, setSelectedKey] = useState("home");
    const navigate = useNavigate();

    const handleMenuClick = (key) => {
      setSelectedKey(key);
      const item = menuItems.find((i) => i.key === key) ||
        menuItems.flatMap(i => i.children || []).find((i) => i.key === key);
      if (item && item.url) {
        navigate(item.url);
        onClose && onClose();
      }
      if (key === "logout") {
        // Implement logout logic here
      }
    };

    return (
      <>
        {/* Drawer Overlay */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-40 z-40"
            onClick={onClose}
          />
        )}

        {/* Drawer Menu */}
        <aside
          className={`fixed top-0 left-0 h-full w-80 bg-[${WICE_COLORS.siderBg}] shadow-2xl z-50 transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
          style={{ fontFamily: 'Poppins, Arial, sans-serif', background: WICE_COLORS.siderBg }}
          onClick={e => e.stopPropagation()}
        >
          {/* WICE Branding Header */}
          <div className="flex items-center gap-3 px-6 py-6 border-b border-blue-900 bg-[#1A2233]">
            <img src="/wice-logo.png" alt="WICE Logo" className="h-10 w-10 rounded-full shadow-lg border-2 border-blue-500" />
            <div>
              <span className="text-2xl font-bold tracking-wide" style={{ color: WICE_COLORS.primary, fontFamily: 'Poppins, Arial, sans-serif' }}>WICE</span>
              <div className="text-xs text-blue-400 font-semibold">Enterprise Logistics</div>
            </div>
          </div>
          {/* Menu Navigation */}
          <nav className="mt-4">
            <ul className="space-y-2">
              {menuItems.map((item) => (
                <li key={item.key}>
                  {item.children ? (
                    <div className="mb-2">
                      <div className="flex items-center gap-2 px-4 py-2 text-white font-semibold text-base">
                        {item.icon}
                        <span>{item.label}</span>
                      </div>
                      <ul className="ml-6 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <li key={child.key}>
                            <button
                              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm font-medium transition-all duration-200 hover:bg-blue-800 active:scale-95 ${selectedKey === child.key ? 'bg-blue-800 text-white' : 'text-blue-100'}`}
                              style={{ fontFamily: 'Poppins, Arial, sans-serif' }}
                              onClick={() => handleMenuClick(child.key)}
                            >
                              <span>{child.label}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <button
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 hover:bg-gray-800 active:scale-95 ${selectedKey === item.key ? 'bg-gray-800 ring-2 ring-blue-500 ring-opacity-30' : ''}`}
                      style={{
                        color: selectedKey === item.key ? WICE_COLORS.white : WICE_COLORS.siderText,
                        fontWeight: selectedKey === item.key ? '600' : '400',
                        fontFamily: 'Poppins, Arial, sans-serif'
                      }}
                      onClick={() => handleMenuClick(item.key)}
                    >
                      <div
                        className={`w-8 h-8 flex items-center justify-center rounded-lg ${selectedKey === item.key ? 'bg-blue-600' : 'bg-gray-800'}`}
                      >
                        {item.icon}
                      </div>
                      <span className="text-sm">{item.label}</span>
                      {selectedKey === item.key && (
                        <div className="ml-auto w-2 h-2 rounded-full bg-blue-500" />
                      )}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          {/* Footer Branding */}
          <div className="absolute bottom-0 left-0 w-full px-6 py-4 border-t border-blue-900 flex items-center justify-between bg-[#1A2233]">
            <span className="text-xs text-gray-400">© 2026 WICE Enterprise</span>
            <span className="text-xs text-blue-400 font-semibold">Empowering Logistics</span>
          </div>
        </aside>
        {/* Hamburger Button for mobile/desktop */}
        {/* <button
          className="fixed top-6 left-6 z-60 p-3 rounded-full bg-white shadow-lg border border-blue-200 flex items-center justify-center hover:bg-blue-50 transition-all duration-200"
          style={{ display: isOpen ? 'none' : 'flex' }}
          onClick={e => { e.stopPropagation(); onClose(false); }}
        >
          <svg className="w-7 h-7 text-blue-700" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button> */}
      </>
    );
  };

  export default Sidebar;