<script lang="ts">
  import { fade, scale } from "svelte/transition";
  import { multiplayerStatusStore } from "../stores/multiplayerStatus";
  import { legacySwitch } from "../utils/multiplayer";
  import { trapModal } from "../utils/modalStack";

  interface Props {
    onSwitch: () => void;
  }

  let { onSwitch }: Props = $props();

  let dismissed = $state(false);
  let legacy = $derived(
    $multiplayerStatusStore ? legacySwitch($multiplayerStatusStore) : null,
  );
  let visible = $derived(!!legacy && !dismissed);

  function close() {
    dismissed = true;
  }

  function switchNow() {
    dismissed = true;
    onSwitch();
  }
</script>

{#if visible}
  <div
    class="modal-background"
    transition:fade={{ duration: 160 }}
    {@attach trapModal(() => ({ onEscape: close }))}
  >
    <div
      class="modal"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="legacy-mp-title"
      transition:scale={{ duration: 160, start: 0.95, opacity: 1 }}
    >
      <h2 id="legacy-mp-title">Multiplayer needs an update</h2>
      <p>
        The legacy Multiplayer server is offline, so lobbies no longer connect.
        Multiplayer now runs on Multiplayer API.
      </p>
      <p>
        Switching installs Multiplayer API{legacy?.gamemodes.length
          ? " with PvP"
          : ""} and removes the legacy mod.
      </p>
      <div class="buttons">
        <button class="switch-button" data-autofocus onclick={switchNow}>
          Switch to Multiplayer API
        </button>
        <button class="later-button" onclick={close}>Later</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-background {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
  }
  .modal {
    background: #2d2d2d;
    outline: 2px solid #fdcf51;
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 0 15px rgba(0, 0, 0, 0.7);
    max-width: 460px;
    width: 86%;
    text-align: center;
  }
  h2 {
    color: #fdcf51;
    margin-bottom: 0.75rem;
    font-family: "M6X11", sans-serif;
  }
  p {
    color: #f4eee0;
    font-size: 1.1rem;
    font-family: "M6X11", sans-serif;
    margin: 0.25rem 0 0.75rem 0;
  }
  .buttons {
    display: flex;
    justify-content: center;
    gap: 0.6rem;
    flex-wrap: wrap;
    margin-top: 1.5rem;
  }
  button {
    padding: 0.6rem 1.2rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    transition: all 0.2s ease;
    font-family: "M6X11", sans-serif;
    color: #fff;
  }
  .switch-button {
    background: #3498db;
    outline: #2980b9 solid 2px;
  }
  .later-button {
    background: #56a786;
    outline: #74cca8 solid 2px;
  }
  button:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }
</style>
