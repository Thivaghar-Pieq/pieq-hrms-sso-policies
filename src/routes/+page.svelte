<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve */
</script>

<svelte:head>
  <title>PIEQ HRMS AuthZ Service</title>
</svelte:head>

<main class="min-h-screen bg-zinc-950 px-6 py-10 text-zinc-100">
  <section class="mx-auto max-w-3xl">
    <p class="text-sm uppercase tracking-wide text-cyan-300">PIEQ HRMS</p>
    <h1 class="mt-3 text-4xl font-semibold">Authorization Service</h1>
    <p class="mt-4 text-zinc-300">
      Standalone authorization APIs for roles, permissions, identities, policy publishing, and
      runtime permission checks.
    </p>

    <div class="mt-8 flex flex-col items-start space-y-6">
      <a
        href="/admin/system-roles"
        class="inline-block rounded-md bg-cyan-600 px-6 py-3 text-lg font-medium text-white shadow hover:bg-cyan-500 transition-colors"
      >
        Open Authorization Management
      </a>

      <div class="w-full rounded-lg border border-zinc-800 bg-zinc-900 p-6 shadow-sm">
        <h2 class="text-xl font-medium text-zinc-100 mb-4">Quick Navigation</h2>
        <ul class="space-y-3">
          <li>
            <a
              href="/admin/system-roles"
              class="text-cyan-400 hover:text-cyan-300 transition-colors">System Roles</a
            >
            <span class="text-zinc-500 ml-2 text-sm">- Manage top-level roles</span>
          </li>
          <li>
            <a href="/admin/permissions" class="text-cyan-400 hover:text-cyan-300 transition-colors"
              >Permissions</a
            >
            <span class="text-zinc-500 ml-2 text-sm">- Define specific access keys</span>
          </li>
          <li>
            <a
              href="/admin/role-permissions"
              class="text-cyan-400 hover:text-cyan-300 transition-colors">Role-Permission Matrix</a
            >
            <span class="text-zinc-500 ml-2 text-sm">- Assign permissions to roles</span>
          </li>
          <li>
            <a
              href="/admin/user-identities"
              class="text-cyan-400 hover:text-cyan-300 transition-colors">User Identities</a
            >
            <span class="text-zinc-500 ml-2 text-sm">- Assign users to roles</span>
          </li>
          <li>
            <a
              href="/admin/policy-versions"
              class="text-cyan-400 hover:text-cyan-300 transition-colors">Policy Versions</a
            >
            <span class="text-zinc-500 ml-2 text-sm">- Publish runtime bundles</span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</main>
