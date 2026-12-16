<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button";
import { Field, FieldLabel } from "@ui-sdk/vue/field";
import { Input } from "@ui-sdk/vue/input";
import { Textarea } from "@ui-sdk/vue/textarea";

const props = defineProps<{ kind: "booking" | "contact" }>();

const { submitForm } = useSiteChat();

const status = ref<{ state: "idle" | "error" | "success"; message: string }>({
  state: "idle",
  message: "",
});

async function onSubmit(event: SubmitEvent) {
  const form = event.currentTarget as HTMLFormElement;
  const fields: Record<string, string> = {};
  for (const [key, value] of new FormData(form).entries()) {
    fields[key] = String(value);
  }

  try {
    const result = await submitForm(props.kind, fields);
    status.value = { state: "success", message: result.success_message };
    form.reset();
  } catch (error) {
    status.value = {
      state: "error",
      message: error instanceof Error ? error.message : "Submission failed. Please try again.",
    };
  }
}
</script>

<template>
  <form class="form-grid" @submit.prevent="onSubmit">
    <template v-if="props.kind === 'booking'">
      <Field name="visitor_name" class="form-field">
        <FieldLabel>Your name</FieldLabel>
        <Input name="visitor_name" autocomplete="name" required />
      </Field>
      <Field name="visitor_email" class="form-field">
        <FieldLabel>Email</FieldLabel>
        <Input name="visitor_email" type="email" autocomplete="email" required />
      </Field>
      <Field name="service" class="form-field">
        <FieldLabel>Service</FieldLabel>
        <Input name="service" />
      </Field>
      <Field name="requested_date" class="form-field">
        <FieldLabel>Preferred date</FieldLabel>
        <Input name="requested_date" type="date" />
      </Field>
      <Field name="requested_time" class="form-field">
        <FieldLabel>Preferred time</FieldLabel>
        <Input name="requested_time" type="time" />
      </Field>
      <Field name="notes" class="form-field">
        <FieldLabel>Notes</FieldLabel>
        <Textarea name="notes" />
      </Field>
    </template>

    <template v-else>
      <Field name="name" class="form-field">
        <FieldLabel>Your name</FieldLabel>
        <Input name="name" autocomplete="name" required />
      </Field>
      <Field name="email" class="form-field">
        <FieldLabel>Email</FieldLabel>
        <Input name="email" type="email" autocomplete="email" required />
      </Field>
      <Field name="message" class="form-field">
        <FieldLabel>Message</FieldLabel>
        <Textarea name="message" required />
      </Field>
    </template>

    <Button
      type="submit"
      class="chat-composer__send"
      pending-announcement="Sending"
      :data-agent-confirm="
        props.kind === 'booking'
          ? 'Sends a booking request to the site owner'
          : 'Sends a contact message to the site owner'
      "
    >
      {{ props.kind === "booking" ? "Request booking" : "Send message" }}
    </Button>

    <p
      v-if="status.state !== 'idle'"
      class="form-status"
      :data-state="status.state"
      role="status"
    >
      {{ status.message }}
    </p>
  </form>
</template>
