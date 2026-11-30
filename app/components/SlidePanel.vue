<script setup lang="ts">
const props = defineProps<{ open: boolean; title: string; eyebrow: string }>();
const emit = defineEmits<{ "update:open": [value: boolean] }>();
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const titleId = useId();
let trigger: HTMLElement | null = null;
let previousOverflow = "";
let closeTimer: ReturnType<typeof setTimeout> | undefined;
const closing = ref(false);

function restore() {
  document.body.style.overflow = previousOverflow;
  trigger?.focus({ preventScroll: true });
}

watch(
  () => props.open,
  async (open) => {
    if (closeTimer) clearTimeout(closeTimer);
    await nextTick();
    if (open) {
      closing.value = false;
      if (!dialog.value?.open) {
        trigger =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialog.value?.showModal();
      }
    } else if (dialog.value?.open) {
      closing.value = true;
      closeTimer = setTimeout(
        () => {
          dialog.value?.close();
          closing.value = false;
          restore();
        },
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220,
      );
    }
  },
);

function requestClose() {
  emit("update:open", false);
}
function backdrop(event: MouseEvent) {
  if (event.target === dialog.value) requestClose();
}
function trap(event: KeyboardEvent) {
  if (event.key !== "Tab" || !dialog.value) return;
  const elements = [
    ...dialog.value.querySelectorAll<HTMLElement>(
      'button, input, textarea, a[href], select, [tabindex="0"]',
    ),
  ].filter((el) => !el.hasAttribute("disabled") && el.getClientRects().length);
  const first = elements[0];
  const last = elements.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
}

onBeforeUnmount(() => {
  if (closeTimer) clearTimeout(closeTimer);
  if (dialog.value?.open) {
    dialog.value.close();
    restore();
  }
});
</script>

<template>
  <dialog
    ref="dialog"
    class="slide-dialog"
    :class="{ 'is-closing': closing }"
    :aria-labelledby="titleId"
    @cancel.prevent="requestClose"
    @click="backdrop"
    @keydown="trap"
  >
    <div class="panel-shell">
      <div class="panel-top">
        <p class="eyebrow">{{ eyebrow }}</p>
        <button
          class="close-button"
          aria-label="Close panel"
          autofocus
          @click="requestClose"
        >
          <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
            fill="none"
            stroke="currentColor"
            stroke-width="1.4"
            aria-hidden="true"
          >
            <path d="m6 6 12 12M6 18 18 6" />
          </svg>
        </button>
      </div>
      <h2 :id="titleId" class="panel-title">{{ title }}</h2>
      <slot />
    </div>
  </dialog>
</template>
