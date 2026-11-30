<script setup lang="ts">
type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ "update:open": [value: boolean] }>();
const siteKey = useRuntimeConfig().public.turnstileSiteKey;
const fields = reactive({
  name: "",
  email: "",
  organization: "",
  message: "",
  website: "",
});
const errors = ref<Record<string, string>>({});
const status = ref("");
const sent = ref(false);
const sending = ref(false);
const token = ref("");
const verificationError = ref("");
const verificationReady = ref(false);
const target = useTemplateRef<HTMLElement>("turnstile");
const errorSummary = useTemplateRef<HTMLElement>("errorSummary");
let widget: string | undefined;
let attempt = 0;
let loader: Promise<void> | undefined;

function loadScript() {
  if (window.turnstile) return Promise.resolve();
  if (loader) return loader;
  loader = new Promise<void>((resolve, reject) => {
    document.getElementById("turnstile-script")?.remove();
    const script = document.createElement("script");
    script.id = "turnstile-script";
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    const timeout = setTimeout(() => {
      script.remove();
      loader = undefined;
      reject(new Error("timeout"));
    }, 12000);
    script.onload = () => {
      clearTimeout(timeout);
      resolve();
    };
    script.onerror = () => {
      clearTimeout(timeout);
      loader = undefined;
      script.remove();
      reject(new Error("blocked"));
    };
    document.head.appendChild(script);
  });
  return loader;
}

function removeWidget() {
  if (widget !== undefined) window.turnstile?.remove(widget);
  widget = undefined;
  token.value = "";
  verificationReady.value = false;
}

async function verify() {
  const current = ++attempt;
  removeWidget();
  verificationError.value = "";
  if (!siteKey) {
    verificationError.value =
      "The contact form is not connected yet. Please check back once the site is launched.";
    return;
  }
  try {
    await loadScript();
    await nextTick();
    if (
      !props.open ||
      sent.value ||
      current !== attempt ||
      !target.value ||
      !window.turnstile
    )
      return;
    widget = window.turnstile.render(target.value, {
      sitekey: siteKey,
      action: "contact",
      theme: "light",
      size: "flexible",
      callback: (value: string) => {
        token.value = value;
        verificationError.value = "";
        verificationReady.value = true;
      },
      "expired-callback": () => {
        token.value = "";
        verificationReady.value = false;
        if (widget !== undefined) window.turnstile?.reset(widget);
      },
      "error-callback": () => {
        token.value = "";
        verificationReady.value = false;
        verificationError.value =
          "Verification could not load. Please retry, or allow the verification service in your browser.";
      },
    });
  } catch {
    if (current === attempt && props.open)
      verificationError.value =
        "Verification could not load. Check your connection or browser privacy settings, then retry.";
  }
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      if (sent.value) {
        sent.value = false;
        status.value = "";
      }
      await nextTick();
      await verify();
    } else {
      ++attempt;
      removeWidget();
    }
  },
);
onBeforeUnmount(() => {
  ++attempt;
  removeWidget();
});

async function submit() {
  if (sending.value) return;
  errors.value = {};
  status.value = "";
  if (!fields.name.trim()) errors.value.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()))
    errors.value.email = "Please enter a valid email address.";
  if (fields.message.trim().length < 10)
    errors.value.message =
      "Please tell us a little more (at least 10 characters).";
  if (Object.keys(errors.value).length) {
    await nextTick();
    errorSummary.value?.focus();
    return;
  }
  if (!token.value) {
    status.value = "Please complete the security verification before sending.";
    return;
  }
  sending.value = true;
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, token: token.value }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      status.value =
        response.status === 429
          ? "There have been several attempts recently. Please wait a few minutes before trying again."
          : response.status === 403
            ? "Security verification expired or could not be confirmed. Please verify again and retry."
            : "Your message could not be submitted. Please try again shortly. Your text has been kept.";
      if (props.open) await verify();
      return;
    }
    sent.value = true;
    removeWidget();
    Object.assign(fields, {
      name: "",
      email: "",
      organization: "",
      message: "",
      website: "",
    });
    status.value =
      "Your message has been submitted. Thank you for getting in touch.";
  } catch {
    status.value =
      "We couldn’t confirm submission. Your text has been kept. Please wait before retrying; the message may already have been accepted.";
    if (props.open) await verify();
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <SlidePanel
    :open="open"
    title="Let’s start a conversation."
    eyebrow="Get in touch"
    @update:open="emit('update:open', $event)"
  >
    <p v-if="!sent" class="panel-description">
      You don’t need a finished brief. A question, a challenge, or a possibility
      is a good place to start.
    </p>
    <div
      class="submission-status"
      :class="{ 'success-message': sent }"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {{ status }}
    </div>
    <div v-if="sent" class="thank-you">
      <span class="success-symbol" aria-hidden="true">✓</span>
      <h3>A thoughtful next step.</h3>
      <p>
        Your inquiry is on its way. Anderson Informatics will follow up using
        the email address you provided.
      </p>
      <button class="button" @click="emit('update:open', false)">
        Back to the site <span aria-hidden="true">↗</span>
      </button>
    </div>
    <form v-else class="contact-form" novalidate @submit.prevent="submit">
      <div
        v-if="Object.keys(errors).length"
        ref="errorSummary"
        tabindex="-1"
        class="validation-summary"
        role="alert"
      >
        <p>Please check the following:</p>
        <ul>
          <li v-for="(error, key) in errors" :key="key">
            <a
              :href="`#contact-${key}`"
              @click.prevent="
                ($event.currentTarget as HTMLAnchorElement)
                  .closest('form')
                  ?.querySelector<HTMLElement>(`#contact-${key}`)
                  ?.focus()
              "
              >{{ error }}</a
            >
          </li>
        </ul>
      </div>
      <div class="field">
        <label for="contact-name">Your name <span>(required)</span></label
        ><input
          id="contact-name"
          v-model="fields.name"
          name="name"
          autocomplete="name"
          maxlength="100"
          required
          :aria-invalid="!!errors.name"
          :aria-describedby="errors.name ? 'name-error' : undefined"
        /><span v-if="errors.name" id="name-error" class="field-error">{{
          errors.name
        }}</span>
      </div>
      <div class="field">
        <label for="contact-email">Email address <span>(required)</span></label
        ><input
          id="contact-email"
          v-model="fields.email"
          name="email"
          type="email"
          autocomplete="email"
          maxlength="254"
          required
          :aria-invalid="!!errors.email"
          :aria-describedby="errors.email ? 'email-error' : undefined"
        /><span v-if="errors.email" id="email-error" class="field-error">{{
          errors.email
        }}</span>
      </div>
      <div class="field">
        <label for="contact-organization"
          >Organization <span>(optional)</span></label
        ><input
          id="contact-organization"
          v-model="fields.organization"
          name="organization"
          autocomplete="organization"
          maxlength="150"
        />
      </div>
      <div class="field">
        <label for="contact-message"
          >What would you like to work on? <span>(required)</span></label
        ><textarea
          id="contact-message"
          v-model="fields.message"
          name="message"
          rows="5"
          minlength="10"
          maxlength="5000"
          required
          :aria-invalid="!!errors.message"
          :aria-describedby="`message-help${errors.message ? ' message-error' : ''}`"
        /><span v-if="errors.message" id="message-error" class="field-error">{{
          errors.message
        }}</span>
        <p id="message-help" class="field-help">
          Please don’t include student records or sensitive personal
          information.
        </p>
      </div>
      <div class="honey-field" aria-hidden="true">
        <label for="contact-website">Leave this empty</label
        ><input
          id="contact-website"
          v-model="fields.website"
          name="website"
          tabindex="-1"
          autocomplete="off"
        />
      </div>
      <div ref="turnstile" class="turnstile-target" />
      <div v-if="verificationError" class="verification-error" role="status">
        <p>{{ verificationError }}</p>
        <button
          v-if="siteKey"
          type="button"
          class="text-button"
          @click="verify"
        >
          Retry verification
        </button>
      </div>
      <button
        class="button send-button"
        type="submit"
        :disabled="sending || !verificationReady"
        :aria-busy="sending"
      >
        {{ sending ? "Submitting…" : "Send message" }}
        <span aria-hidden="true">↗</span>
      </button>
      <p class="field-help">
        Your details are used to respond to your inquiry. Netlify, Cloudflare,
        and Mailgun help securely process your request.
      </p>
    </form>
  </SlidePanel>
</template>
