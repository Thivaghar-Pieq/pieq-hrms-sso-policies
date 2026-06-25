<script lang="ts">
  /* eslint-disable svelte/prefer-svelte-reactivity */
  import { adminApiClient } from '$lib/client/adminApiClient';
  import type { PageData } from './$types';

  export let data: PageData;

  const { roles, permissions } = data;

  let selectedRoleCuid = '';
  let selectedRolePermissions: Set<string> = new Set();
  let originalRolePermissions: Set<string> = new Set();
  let isLoadingAssignments = false;
  let isSaving = false;
  let errorMsg = '';
  let successMsg = '';
  let isConfirmModalOpen = false;

  $: hasUnsavedChanges =
    selectedRoleCuid !== '' && !setsAreEqual(selectedRolePermissions, originalRolePermissions);

  function setsAreEqual(a: Set<string>, b: Set<string>) {
    if (a.size !== b.size) return false;
    for (let item of a) if (!b.has(item)) return false;
    return true;
  }

  async function handleRoleSelect(e: Event) {
    const cuid = (e.target as HTMLSelectElement).value;
    if (hasUnsavedChanges) {
      const confirmed = confirm('You have unsaved changes. Discard them?');
      if (!confirmed) {
        // revert select
        selectedRoleCuid = Array.from(roles).find((r) => r.cuid === selectedRoleCuid)?.cuid || '';
        return;
      }
    }

    selectedRoleCuid = cuid;
    errorMsg = '';
    successMsg = '';

    if (!selectedRoleCuid) {
      selectedRolePermissions = new Set();
      originalRolePermissions = new Set();
      return;
    }

    isLoadingAssignments = true;
    try {
      const assignments = await adminApiClient.get<{ permission_cuid: string }[]>(
        `/api/admin/role-permissions/${selectedRoleCuid}`
      );
      const cuids = assignments.map((a) => a.permission_cuid);
      originalRolePermissions = new Set(cuids);
      selectedRolePermissions = new Set(cuids);
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Failed to load assignments';
    } finally {
      isLoadingAssignments = false;
    }
  }

  function togglePermission(cuid: string) {
    if (selectedRolePermissions.has(cuid)) {
      selectedRolePermissions.delete(cuid);
    } else {
      selectedRolePermissions.add(cuid);
    }
    selectedRolePermissions = selectedRolePermissions; // trigger reactivity
  }

  function confirmSave() {
    if (!selectedRoleCuid) {
      errorMsg = 'Please select a role first.';
      return;
    }
    isConfirmModalOpen = true;
  }

  async function saveAssignments() {
    isConfirmModalOpen = false;
    isSaving = true;
    errorMsg = '';
    successMsg = '';

    try {
      await adminApiClient.put(`/api/admin/role-permissions/${selectedRoleCuid}`, {
        permission_cuids: Array.from(selectedRolePermissions)
      });
      originalRolePermissions = new Set(selectedRolePermissions);
      successMsg = 'Permissions updated successfully.';
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Failed to save assignments';
    } finally {
      isSaving = false;
    }
  }
</script>

<div class="space-y-6">
  <div class="bg-white shadow sm:rounded-lg p-6">
    <div class="flex items-center space-x-4">
      <label for="role" class="block text-sm font-medium text-gray-700">Select Role:</label>
      <select
        id="role"
        value={selectedRoleCuid}
        on:change={handleRoleSelect}
        class="mt-1 block w-64 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
      >
        <option value="">-- Choose a Role --</option>
        {#each roles as role (role.cuid)}
          <option value={role.cuid}>{role.name}</option>
        {/each}
      </select>

      {#if isLoadingAssignments}
        <span class="text-sm text-gray-500">Loading...</span>
      {/if}

      {#if hasUnsavedChanges}
        <span class="text-sm font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded"
          >Unsaved changes</span
        >
      {/if}

      <div class="flex-1"></div>

      <button
        on:click={confirmSave}
        disabled={!hasUnsavedChanges || isSaving}
        class="bg-blue-600 text-white px-4 py-2 rounded-md font-medium disabled:opacity-50 hover:bg-blue-700 transition-colors"
      >
        Save Changes
      </button>
    </div>

    {#if errorMsg}
      <div class="mt-4 p-4 text-sm text-red-700 bg-red-50 rounded-md">
        {errorMsg}
      </div>
    {/if}
    {#if successMsg}
      <div class="mt-4 p-4 text-sm text-green-700 bg-green-50 rounded-md">
        {successMsg}
      </div>
    {/if}
  </div>

  {#if selectedRoleCuid && !isLoadingAssignments}
    <div class="bg-white shadow overflow-hidden sm:rounded-lg">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16"
              >Assign</th
            >
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >Permission Key</th
            >
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >Status</th
            >
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          {#each permissions as perm (perm.cuid)}
            <tr
              class="hover:bg-gray-50 cursor-pointer"
              on:click={() => togglePermission(perm.cuid)}
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={selectedRolePermissions.has(perm.cuid)}
                  on:click|stopPropagation={() => togglePermission(perm.cuid)}
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                />
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900"
                >{perm.permission_key}</td
              >
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <span
                  class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full {perm.status
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'}"
                >
                  {perm.status ? 'Active' : 'Inactive'}
                </span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {:else if !selectedRoleCuid}
    <div
      class="text-center py-12 bg-white shadow sm:rounded-lg border-2 border-dashed border-gray-300"
    >
      <p class="text-gray-500">Please select a role to manage its permissions.</p>
    </div>
  {/if}
</div>

{#if isConfirmModalOpen}
  <div class="fixed inset-0 z-10 overflow-y-auto">
    <div
      class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0"
    >
      <div
        class="fixed inset-0 transition-opacity"
        aria-hidden="true"
        on:click={() => (isConfirmModalOpen = false)}
      >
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
            <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
              <h3 class="text-lg leading-6 font-medium text-gray-900">Save Role Permissions</h3>
              <div class="mt-2">
                <p class="text-sm text-gray-500">
                  Are you sure you want to save these permission changes for the selected role?
                  Users with this role will be impacted immediately.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            on:click={saveAssignments}
            type="button"
            class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm"
            >Confirm Save</button
          >
          <button
            on:click={() => (isConfirmModalOpen = false)}
            type="button"
            class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >Cancel</button
          >
        </div>
      </div>
    </div>
  </div>
{/if}
