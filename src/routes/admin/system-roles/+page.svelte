<script lang="ts">
  import { adminApiClient } from '$lib/client/adminApiClient';
  import type { PageData } from './$types';

  export let data: PageData;

  let roles = data.roles;
  let searchQuery = '';

  $: filteredRoles = roles.filter((role) =>
    role.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  let isModalOpen = false;
  let isEditing = false;
  let editingCuid: string | null = null;
  let formData = { name: '', status: true };
  let errorMsg = '';

  function openCreateModal() {
    isEditing = false;
    editingCuid = null;
    formData = { name: '', status: true };
    errorMsg = '';
    isModalOpen = true;
  }

  function openEditModal(role: (typeof roles)[0]) {
    isEditing = true;
    editingCuid = role.cuid;
    formData = { name: role.name, status: role.status };
    errorMsg = '';
    isModalOpen = true;
  }

  function closeModal() {
    isModalOpen = false;
  }

  async function saveRole() {
    errorMsg = '';
    if (!formData.name.trim()) {
      errorMsg = 'System role name is required';
      return;
    }
    if (formData.name.length > 100) {
      errorMsg = 'System role name must be max 100 characters';
      return;
    }

    try {
      if (isEditing && editingCuid) {
        const updated = await adminApiClient.put<(typeof roles)[0]>(
          `/api/admin/system-roles/${editingCuid}`,
          formData
        );
        roles = roles.map((r) => (r.cuid === editingCuid ? updated : r));
      } else {
        const created = await adminApiClient.post<(typeof roles)[0]>(
          '/api/admin/system-roles',
          formData
        );
        roles = [...roles, created];
      }
      closeModal();
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Failed to save system role';
    }
  }
</script>

<div class="space-y-6">
  <div class="flex justify-between items-center">
    <div class="relative w-64">
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="Search roles..."
        class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
      />
    </div>
    <button
      on:click={openCreateModal}
      class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium"
    >
      Add Role
    </button>
  </div>

  <div class="bg-white shadow overflow-hidden sm:rounded-lg">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr>
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >Name</th
          >
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >Status</th
          >
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >Created At</th
          >
          <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >Updated At</th
          >
          <th
            class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
            >Actions</th
          >
        </tr>
      </thead>
      <tbody class="bg-white divide-y divide-gray-200">
        {#each filteredRoles as role (role.cuid)}
          <tr>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900"
              >{role.name}</td
            >
            <td class="px-6 py-4 whitespace-nowrap text-sm">
              <span
                class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full {role.status
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'}"
              >
                {role.status ? 'Active' : 'Inactive'}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
              >{new Date(role.created_at).toLocaleString()}</td
            >
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
              >{new Date(role.updated_at).toLocaleString()}</td
            >
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <button on:click={() => openEditModal(role)} class="text-blue-600 hover:text-blue-900"
                >Edit</button
              >
            </td>
          </tr>
        {:else}
          <tr>
            <td colspan="5" class="px-6 py-4 text-center text-sm text-gray-500">No roles found</td>
          </tr>
        {/each}
      </tbody>
    </table>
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
              <h3 class="text-lg leading-6 font-medium text-gray-900">
                {isEditing ? 'Edit Role' : 'Add Role'}
              </h3>
              <div class="mt-4 space-y-4">
                {#if errorMsg}
                  <div class="text-red-600 text-sm">{errorMsg}</div>
                {/if}
                <div>
                  <label for="name" class="block text-sm font-medium text-gray-700">Role Name</label
                  >
                  <input
                    type="text"
                    id="name"
                    bind:value={formData.name}
                    class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div class="flex items-center">
                  <input
                    id="status"
                    type="checkbox"
                    bind:checked={formData.status}
                    class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label for="status" class="ml-2 block text-sm text-gray-900">Active Status</label>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            on:click={saveRole}
            type="button"
            class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm"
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
