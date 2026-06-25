<script lang="ts">
  import { adminApiClient } from '$lib/client/adminApiClient';
  import type { PageData } from './$types';

  export let data: PageData;

  let identities = data.identities;
  const roles = data.roles;

  let searchQuery = '';
  let roleFilter = '';
  let statusFilter = '';

  $: filteredIdentities = identities.filter((identity) => {
    const matchSearch =
      identity.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      identity.keycloak_sub.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = roleFilter ? identity.system_role_cuid === roleFilter : true;
    const matchStatus =
      statusFilter === 'active'
        ? identity.account_status
        : statusFilter === 'inactive'
          ? !identity.account_status
          : true;
    return matchSearch && matchRole && matchStatus;
  });

  let isModalOpen = false;
  let isSaving = false;
  let editingSub: string | null = null;
  let formData = { system_role_cuid: '' };
  let errorMsg = '';

  function openAssignModal(identity: (typeof identities)[0]) {
    editingSub = identity.keycloak_sub;
    formData = { system_role_cuid: identity.system_role_cuid };
    errorMsg = '';
    isModalOpen = true;
  }

  function closeModal() {
    isModalOpen = false;
  }

  async function saveRoleAssignment() {
    errorMsg = '';
    if (!formData.system_role_cuid) {
      errorMsg = 'System role is required';
      return;
    }

    isSaving = true;
    try {
      if (editingSub) {
        const updated = await adminApiClient.put<(typeof identities)[0]>(
          `/api/admin/user-identities/${editingSub}/role`,
          formData
        );
        identities = identities.map((i) => (i.cuid === updated.cuid ? updated : i));
      }
      closeModal();
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Failed to assign role';
    } finally {
      isSaving = false;
    }
  }
</script>

<div class="space-y-6">
  <div
    class="bg-white p-4 shadow sm:rounded-lg flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4"
  >
    <div class="relative flex-1">
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="Search by username or Keycloak sub..."
        class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
      />
    </div>

    <div>
      <select
        bind:value={roleFilter}
        class="w-full pl-3 pr-10 py-2 border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
      >
        <option value="">All Roles</option>
        {#each roles as role (role.cuid)}
          <option value={role.cuid}>{role.name}</option>
        {/each}
      </select>
    </div>

    <div>
      <select
        bind:value={statusFilter}
        class="w-full pl-3 pr-10 py-2 border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
      >
        <option value="">All Statuses</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
    </div>
  </div>

  <div class="bg-white shadow overflow-hidden sm:rounded-lg">
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >Username</th
            >
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >Keycloak Sub</th
            >
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >Employee CUID</th
            >
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >System Role</th
            >
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >Account Status</th
            >
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >Last Login</th
            >
            <th
              class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >Actions</th
            >
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          {#each filteredIdentities as identity (identity.cuid)}
            <tr>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900"
                >{identity.username}</td
              >
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono"
                >{identity.keycloak_sub}</td
              >
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono"
                >{identity.employee_cuid}</td
              >
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-medium bg-blue-100 text-blue-800"
                >
                  {identity.system_role?.name || 'Unknown'}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <span
                  class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full {identity.account_status
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'}"
                >
                  {identity.account_status ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {identity.last_login ? new Date(identity.last_login).toLocaleString() : 'Never'}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  on:click={() => openAssignModal(identity)}
                  class="text-blue-600 hover:text-blue-900">Assign Role</button
                >
              </td>
            </tr>
          {:else}
            <tr>
              <td colspan="7" class="px-6 py-4 text-center text-sm text-gray-500"
                >No identities found</td
              >
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

{#if isModalOpen}
  <div class="fixed inset-0 z-10 overflow-y-auto">
    <div
      class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0"
    >
      <div class="fixed inset-0 transition-opacity" aria-hidden="true" on:click={closeModal}>
        <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
      </div>
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"
        >&#8203;</span
      >
      <div
        class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full"
      >
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900">Assign System Role</h3>
              <div class="mt-4 space-y-4">
                {#if errorMsg}
                  <div class="text-red-600 text-sm">{errorMsg}</div>
                {/if}
                <div>
                  <label for="role_select" class="block text-sm font-medium text-gray-700"
                    >System Role</label
                  >
                  <select
                    id="role_select"
                    bind:value={formData.system_role_cuid}
                    class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  >
                    <option value="" disabled>Select a role...</option>
                    {#each roles.filter((r) => r.status) as role (role.cuid)}
                      <option value={role.cuid}>{role.name}</option>
                    {/each}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            on:click={saveRoleAssignment}
            disabled={isSaving}
            type="button"
            class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none disabled:opacity-50 sm:ml-3 sm:w-auto sm:text-sm"
            >Save</button
          >
          <button
            on:click={closeModal}
            type="button"
            class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >Cancel</button
          >
        </div>
      </div>
    </div>
  </div>
{/if}
