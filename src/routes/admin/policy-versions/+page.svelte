<script lang="ts">
  import { adminApiClient } from '$lib/client/adminApiClient';

  let isPublishing = false;
  let publishVersion = '';
  let errorMsg = '';
  let successResult: unknown = null;

  async function publishPolicy() {
    errorMsg = '';
    successResult = null;

    if (!publishVersion.trim()) {
      errorMsg = 'Version name is required';
      return;
    }

    isPublishing = true;
    try {
      successResult = await adminApiClient.post('/api/admin/policies/publish', {
        version: publishVersion.trim()
      });
      publishVersion = '';
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : 'Failed to publish policy';
    } finally {
      isPublishing = false;
    }
  }
</script>

<div class="space-y-6">
  <!-- Publish Section -->
  <div class="bg-white shadow sm:rounded-lg p-6">
    <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Publish New Policy Version</h3>

    <div class="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
      <div class="flex">
        <div class="ml-3">
          <p class="text-sm text-blue-700">
            <strong>Note:</strong> OPA bundle generation and OPA publishing are not implemented yet. Currently,
            this action only creates a database version record.
          </p>
        </div>
      </div>
    </div>

    <div class="flex items-end space-x-4">
      <div class="flex-1 max-w-sm">
        <label for="version" class="block text-sm font-medium text-gray-700"
          >Version Identifier</label
        >
        <div class="mt-1">
          <input
            type="text"
            id="version"
            bind:value={publishVersion}
            placeholder="e.g. v1.0.0"
            class="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
          />
        </div>
      </div>
      <button
        on:click={publishPolicy}
        disabled={isPublishing}
        class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium disabled:opacity-50"
      >
        {isPublishing ? 'Publishing...' : 'Publish Policy'}
      </button>
    </div>

    {#if errorMsg}
      <div class="mt-4 text-sm text-red-600">{errorMsg}</div>
    {/if}

    {#if successResult}
      <div class="mt-4 p-4 bg-green-50 rounded-md border border-green-200">
        <h4 class="text-sm font-medium text-green-800 mb-2">
          Successfully published database record:
        </h4>
        <pre
          class="text-xs text-green-900 overflow-x-auto p-2 bg-green-100 rounded">{JSON.stringify(
            successResult,
            null,
            2
          )}</pre>
      </div>
    {/if}
  </div>

  <!-- History Placeholder -->
  <div class="bg-white shadow sm:rounded-lg">
    <div class="px-4 py-5 sm:px-6 border-b border-gray-200">
      <h3 class="text-lg leading-6 font-medium text-gray-900">Policy Version History</h3>
    </div>
    <div class="p-12 text-center border-2 border-dashed border-gray-200 m-6 rounded-lg">
      <svg
        class="mx-auto h-12 w-12 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
        />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">History Unavailable</h3>
      <p class="mt-1 text-sm text-gray-500">
        Policy-version history will be available here after the list API endpoint is implemented.
      </p>
    </div>
  </div>
</div>
