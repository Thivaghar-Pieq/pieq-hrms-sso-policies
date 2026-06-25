<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve */
  import { page } from '$app/stores';

  const navigation = [
    { name: 'System Roles', href: '/admin/system-roles' },
    { name: 'Permissions', href: '/admin/permissions' },
    { name: 'Role-Permission Matrix', href: '/admin/role-permissions' },
    { name: 'User Identities', href: '/admin/user-identities' },
    { name: 'Policy Versions', href: '/admin/policy-versions' }
  ];

  $: currentTitle =
    navigation.find((item) => $page.url.pathname.startsWith(item.href))?.name || 'Admin Dashboard';
</script>

<div class="min-h-screen bg-gray-50 flex flex-col md:flex-row">
  <!-- Sidebar -->
  <aside class="w-full md:w-64 bg-slate-900 text-white flex flex-col shadow-lg">
    <div class="p-6">
      <h1 class="text-xl font-bold tracking-wider text-blue-400">PIEQ HRMS</h1>
      <p class="text-sm text-slate-400 mt-1">Authorization Service</p>
    </div>

    <nav class="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
      {#each navigation as item (item.name)}
        {@const isActive = $page.url.pathname.startsWith(item.href)}
        <a
          href={item.href}
          class="block px-4 py-2.5 rounded-md text-sm font-medium transition-colors {isActive
            ? 'bg-blue-600 text-white shadow-sm'
            : 'text-slate-300 hover:bg-slate-800 hover:text-white'}"
        >
          {item.name}
        </a>
      {/each}
    </nav>
  </aside>

  <!-- Main Content -->
  <main class="flex-1 flex flex-col min-h-0 overflow-hidden">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200 px-8 py-4 shadow-sm flex-none">
      <h2 class="text-2xl font-semibold text-gray-800">{currentTitle}</h2>
    </header>

    <!-- Page Content -->
    <div class="flex-1 p-8 overflow-auto">
      <div class="max-w-7xl mx-auto">
        <slot />
      </div>
    </div>
  </main>
</div>
