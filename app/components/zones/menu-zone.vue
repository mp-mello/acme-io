<script setup lang="ts">
  import { Command, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandItemIcon, CommandItemText, CommandList, CommandPage, createCommandController } from "@ui-sdk/vue/command";
  import { Drawer, DrawerBackdrop, DrawerContent, DrawerTitle, DrawerTrigger, createDrawerController } from "@ui-sdk/vue/drawer";
  import Add24Regular from "@vicons/fluent/es/Add24Regular";
  import ArrowDownload24Regular from "@vicons/fluent/es/ArrowDownload24Regular";
  import ArrowLeft24Regular from "@vicons/fluent/es/ArrowLeft24Regular";
  import ChatHelp24Regular from "@vicons/fluent/es/ChatHelp24Regular";
  import ChevronRight24Regular from "@vicons/fluent/es/ChevronRight24Regular";
  import Desktop24Regular from "@vicons/fluent/es/Desktop24Regular";
  import Document24Regular from "@vicons/fluent/es/Document24Regular";
  import History24Regular from "@vicons/fluent/es/History24Regular";
  import Navigation24Regular from "@vicons/fluent/es/Navigation24Regular";
  import News24Regular from "@vicons/fluent/es/News24Regular";
  import Pin24Regular from "@vicons/fluent/es/Pin24Regular";
  import Settings24Regular from "@vicons/fluent/es/Settings24Regular";
  import Sparkle24Regular from "@vicons/fluent/es/Sparkle24Regular";
  import WeatherMoon24Regular from "@vicons/fluent/es/WeatherMoon24Regular";
  import WeatherSunny24Regular from "@vicons/fluent/es/WeatherSunny24Regular";
  import type { Component } from "vue";
import { shortcuts } from "~/config/shortcuts";
  import { PAGE_ROUTES, PAGE_TITLES, isAbsoluteUrl, type PageRoute } from "~~/shared/site";

  const router = useRouter();
  const route = useRoute();
  const drawer = createDrawerController();
  const { config } = useSiteConfig();
  const { content } = useSiteContent();
  const { zones } = useSiteZones();
  const { ask, reset, openConversation } = useSiteChat();
  const { entries: recent_entries, load: loadRecent, restore } = useRecentChats();
  const { install } = useInstallPrompt();
  const { next: next_color_mode, next_label: color_next_label, cycle: cycleColorMode } = useColorMode();

  const command = createCommandController();
  const page_stack = ref<string[]>([]);
  const page_direction = ref<"forward" | "back">("forward");
  const page_back_request = ref(false);
  const install_hint = ref("");

  const chat_query = computed(() => (route.query.chat === "mock" ? { chat: "mock" } : {}));
  const is_placeholder_logo = computed(() => config.theme.logo_url === "/logo.svg");

  onMounted(loadRecent);

  function labelFor(path: string): string {
    if (path === "/") return "Chat";
    const content_page = content.pages.find((page) => page.path === path);
    if (content_page) return content_page.nav_label || content_page.title;
    const section_id = path.replace("/section/", "");
    const section = content.sections[section_id];
    if (section) return section.title;
    const page = (Object.keys(PAGE_TITLES) as PageRoute[]).find((candidate) => candidate === path);
    return page ? PAGE_TITLES[page] : path.replace("/", "").replace(/^./, (letter) => letter.toUpperCase());
  }

  const stock_pages = computed(() =>
    (zones.menu.pages === "all" ? [...PAGE_ROUTES] : zones.menu.pages)
      .filter((path) => path !== "/" && path !== "/articles")
      .map((path) => ({
        value: `page ${path}`,
        label: labelFor(path),
        path,
        depth: 0,
        keywords: ["page", path, labelFor(path)],
      })),
  );

  const content_page_items = computed(() => {
    const stock_paths = new Set(stock_pages.value.map((page) => page.path));
    return content.pages
      .filter((page) => page.nav && !page.hidden && !stock_paths.has(page.path))
      .sort(
        (a, b) =>
          a.order - b.order ||
          (a.nav_label || a.title).localeCompare(b.nav_label || b.title),
      )
      .map((page) => ({
        value: `page ${page.path}`,
        label: page.nav_label || page.title,
        path: page.path,
        depth: Math.max(0, page.path.split("/").filter(Boolean).length - 1),
        keywords: ["page", page.path, page.title, page.nav_label],
      }));
  });

  const pages = computed(() => [...stock_pages.value, ...content_page_items.value]);

  const pinned = computed(() => zones.menu.pinned.map((path) => ({ value: `pinned ${path}`, label: labelFor(path), path })));

  const prompts = computed(() =>
    (zones.menu.prompts.length ? zones.menu.prompts : config.suggested_chips).map((chip) => ({
      value: `ask ${chip}`,
      label: chip,
      keywords: ["prompt", chip],
    })),
  );

  const recent_items = computed(() => {
    const seen = new Set<string>();
    return recent_entries.value.filter((entry) => {
      const key = entry.title.toLowerCase().trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });

  const articles = computed(() =>
    content.articles.map((article) => ({
      value: `article ${article.slug}`,
      label: article.title,
      slug: article.slug,
      keywords: [article.summary, ...article.tags],
    })),
  );

  const answer_items = computed(() => {
    const normalize = (text: string) => text.toLowerCase().trim().replace(/[?.!]+$/, "");
    const seen = new Set(config.suggested_chips.map(normalize));
    const items: { value: string; label: string; keywords: string[] }[] = [];

    const push = (text: string, keywords: string[]) => {
      const key = normalize(text);
      if (!key || seen.has(key)) return;
      seen.add(key);
      items.push({ value: `answer ${text}`, label: text, keywords });
    };

    for (const entry of content.faq) {
      push(entry.question, ["faq", entry.answer_markdown.slice(0, 120)]);
    }
    for (const card of content.answers) {
      for (const alias of card.question_aliases) {
        push(alias, ["answer", card.body_markdown.slice(0, 120)]);
      }
    }

    return items.sort((a, b) => a.label.localeCompare(b.label));
  });

  const theme_icon = computed(() =>
    next_color_mode.value === "light"
      ? WeatherSunny24Regular
      : next_color_mode.value === "dark"
        ? WeatherMoon24Regular
        : Desktop24Regular,
  );

  const preference_items = computed(() => {
    const items: { value: string; label: string; icon: Component; disabled: boolean }[] = [
      { value: "install app", label: "Install app", icon: ArrowDownload24Regular, disabled: false },
      { value: "cycle theme", label: color_next_label.value, icon: theme_icon.value, disabled: false },
    ];
    return items;
  });

  const categories = computed<
    { value: string; page: string; label: string; icon: Component; count: number }[]
  >(() => [
    { value: "category suggestions", page: "suggestions", label: "Suggestions", icon: Sparkle24Regular, count: prompts.value.length },
    { value: "category articles", page: "articles", label: "Articles", icon: News24Regular, count: articles.value.length },
    { value: "category answers", page: "answers", label: "Answers", icon: ChatHelp24Regular, count: answer_items.value.length },
    { value: "category pages", page: "pages", label: "Pages", icon: Document24Regular, count: pages.value.length },
    { value: "category preferences", page: "preferences", label: "Preferences", icon: Settings24Regular, count: preference_items.value.length },
  ]);

  const page_title = computed(() => {
    const current = page_stack.value[page_stack.value.length - 1];
    return categories.value.find((category) => category.page === current)?.label ?? "";
  });

  const search_placeholder = computed(() =>
    page_title.value
      ? `Search ${page_title.value.toLowerCase()}…`
      : "Search pages, suggestions and preferences…",
  );

  function onPagesChange(_next: string[], details: { reason: string }) {
    page_direction.value =
      details.reason === "back" ||
      details.reason === "escape-key" ||
      page_back_request.value
        ? "back"
        : "forward";
    page_back_request.value = false;
  }

  function goBack() {
    page_back_request.value = true;
    if (!command.pop()) page_back_request.value = false;
  }

  function onDrawerOpenComplete(open: boolean) {
    if (open) return;
    command.setPages([]);
    command.setQuery("");
    page_direction.value = "forward";
    install_hint.value = "";
  }

  async function startChat() {
    const target = zones.menu.cta?.to ?? "/";
    if (isAbsoluteUrl(target)) {
      window.location.assign(target);
      return;
    }
    if (route.path !== target) await router.push({ path: target, query: chat_query.value });
    await nextTick();
    document.getElementById("chat-input")?.focus();
  }

  async function onAction(value: string) {
    if (value === "back") {
      goBack();
      return;
    }
    if (value.startsWith("category ")) return;

    if (value === "install app") {
      install_hint.value = "";
      const supported = await install();
      if (supported) drawer.close();
      else {
        install_hint.value =
          "Use your browser menu → Install app. On iPhone or iPad, tap Share → Add to Home Screen.";
      }
      return;
    }

    drawer.close();

    if (value === "cycle theme") {
      cycleColorMode();
      return;
    }
    if (value === "new chat") {
      reset();
      router.push({ path: "/", query: chat_query.value });
      return;
    }
    if (value.startsWith("recent ")) {
      const conversation = restore(value.slice("recent ".length));
      if (!conversation) return;
      if (route.path !== "/") router.push({ path: "/", query: chat_query.value });
      openConversation(conversation);
      return;
    }
    if (value.startsWith("article ")) {
      router.push({ path: `/articles/${value.slice("article ".length)}`, query: chat_query.value });
      return;
    }
    if (value.startsWith("answer ")) {
      const question = value.slice("answer ".length);
      ask(question, question);
      return;
    }
    if (value.startsWith("ask ")) {
      const prompt = value.slice("ask ".length);
      ask(prompt, prompt);
      return;
    }
    if (value.startsWith("page ")) {
      router.push({ path: value.slice("page ".length), query: chat_query.value });
      return;
    }
    if (value.startsWith("pinned ")) {
      router.push({ path: value.slice("pinned ".length), query: chat_query.value });
    }
  }
</script>

<template>
  <div class="menu-zone">
    <NuxtLink
      to="/"
      class="menu-zone__logo"
      :aria-label="`${config.name} home`">
      <span
        v-if="is_placeholder_logo"
        class="menu-zone__logo-mark"
        aria-hidden="true" />
      <img
        v-else-if="config.theme.logo_url"
        class="menu-zone__logo-image"
        :src="config.theme.logo_url"
        alt="" />
      <span class="menu-zone__wordmark">{{ config.name }}</span>
    </NuxtLink>

    <nav
      v-if="zones.menu.nav.length"
      class="menu-zone__nav"
      aria-label="Main">
      <NuxtLink
        v-for="path in zones.menu.nav"
        :key="path"
        :to="{ path, query: chat_query }"
        class="menu-zone__link"
        :aria-current="route.path === path ? 'page' : undefined">
        {{ labelFor(path) }}
      </NuxtLink>
    </nav>

    <div class="menu-zone__actions">
      <a
        v-if="zones.menu.cta && isAbsoluteUrl(zones.menu.cta.to)"
        class="menu-zone__cta"
        :href="zones.menu.cta.to">
        {{ zones.menu.cta.label }}
      </a>

      <button
        v-else-if="zones.menu.cta"
        type="button"
        class="menu-zone__cta"
        @click="startChat">
        {{ zones.menu.cta.label }}
      </button>

      <Drawer
        :controller="drawer"
        side="top"
        @open-change-complete="onDrawerOpenComplete">
        <DrawerTrigger
          class="menu-zone__trigger"
          aria-label="Open menu"
          :shortcut="shortcuts.open_menu">
          <Navigation24Regular
            class="menu-zone__icon"
            aria-hidden="true" />
        </DrawerTrigger>

      <DrawerBackdrop class="menu-drawer__backdrop" />
      <DrawerContent
        class="menu-drawer__content"
        initial-focus="#menu-command-input">
        <div
          class="menu-drawer__grip"
          aria-hidden="true" />
        <DrawerTitle class="visually-hidden">Menu</DrawerTitle>

        <Command
          v-model:pages="page_stack"
          :controller="command"
          auto-highlight
          @action="onAction"
          @pages-change="onPagesChange">
          <CommandInput
            id="menu-command-input"
            class="menu-zone__input"
            aria-label="Search menu"
            :placeholder="search_placeholder" />
          <CommandEmpty>No matches</CommandEmpty>
          <CommandList>
            <CommandItem v-if="page_stack.length" value="back">
              <CommandItemIcon mirror>
                <ArrowLeft24Regular aria-hidden="true" />
              </CommandItemIcon>
              <CommandItemText>Back</CommandItemText>
              <span class="menu-zone__hint">Esc</span>
            </CommandItem>

            <CommandPage>
              <CommandGroup class="menu-zone__page" :data-direction="page_direction">
                <CommandGroupLabel>Chat</CommandGroupLabel>
                <CommandItem
                  value="new chat"
                  :keywords="['new', 'chat', 'reset', 'start']">
                  <CommandItemIcon>
                    <Add24Regular aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>New chat</CommandItemText>
                </CommandItem>
              </CommandGroup>

              <CommandGroup
                v-if="recent_items.length"
                class="menu-zone__page"
                :data-direction="page_direction">
                <CommandGroupLabel>Recent</CommandGroupLabel>
                <CommandItem
                  v-for="entry in recent_items"
                  :key="entry.id"
                  :value="`recent ${entry.id}`"
                  :keywords="['recent', entry.title]">
                  <CommandItemIcon>
                    <History24Regular aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>{{ entry.title }}</CommandItemText>
                </CommandItem>
              </CommandGroup>

              <CommandGroup
                v-if="pinned.length"
                class="menu-zone__page"
                :data-direction="page_direction">
                <CommandGroupLabel>Pinned</CommandGroupLabel>
                <CommandItem
                  v-for="item in pinned"
                  :key="item.value"
                  :value="item.value">
                  <CommandItemIcon>
                    <Pin24Regular aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>{{ item.label }}</CommandItemText>
                </CommandItem>
              </CommandGroup>

              <CommandGroup class="menu-zone__page" :data-direction="page_direction">
                <CommandGroupLabel>Browse</CommandGroupLabel>
                <CommandItem
                  v-for="category in categories"
                  :key="category.value"
                  :value="category.value"
                  :page="category.page"
                  :keywords="[category.label, 'category']">
                  <CommandItemIcon>
                    <component :is="category.icon" aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>{{ category.label }}</CommandItemText>
                  <span class="menu-zone__hint">{{ category.count }}</span>
                  <ChevronRight24Regular class="menu-zone__chevron" aria-hidden="true" />
                </CommandItem>
              </CommandGroup>
            </CommandPage>

            <CommandPage value="suggestions">
              <CommandGroup class="menu-zone__page" :data-direction="page_direction">
                <CommandGroupLabel>Suggestions</CommandGroupLabel>
                <CommandItem
                  v-for="item in prompts"
                  :key="item.value"
                  :value="item.value">
                  <CommandItemIcon>
                    <Sparkle24Regular aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>{{ item.label }}</CommandItemText>
                </CommandItem>
              </CommandGroup>
            </CommandPage>

            <CommandPage value="articles">
              <CommandGroup class="menu-zone__page" :data-direction="page_direction">
                <CommandGroupLabel>Articles</CommandGroupLabel>
                <CommandItem
                  v-for="item in articles"
                  :key="item.value"
                  :value="item.value"
                  :keywords="item.keywords">
                  <CommandItemIcon>
                    <News24Regular aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>{{ item.label }}</CommandItemText>
                </CommandItem>
              </CommandGroup>
            </CommandPage>

            <CommandPage value="answers">
              <CommandGroup class="menu-zone__page" :data-direction="page_direction">
                <CommandGroupLabel>Answers</CommandGroupLabel>
                <CommandItem
                  v-for="item in answer_items"
                  :key="item.value"
                  :value="item.value"
                  :keywords="item.keywords">
                  <CommandItemIcon>
                    <ChatHelp24Regular aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>{{ item.label }}</CommandItemText>
                </CommandItem>
              </CommandGroup>
            </CommandPage>

            <CommandPage value="pages">
              <CommandGroup class="menu-zone__page" :data-direction="page_direction">
                <CommandGroupLabel>Pages</CommandGroupLabel>
                <CommandItem
                  v-for="item in pages"
                  :key="item.value"
                  :value="item.value"
                  :keywords="item.keywords"
                  class="menu-zone__page-item"
                  :style="item.depth ? { '--menu-depth': String(item.depth) } : undefined">
                  <CommandItemIcon>
                    <Document24Regular aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>{{ item.label }}</CommandItemText>
                  <span
                    v-if="item.depth"
                    class="menu-zone__hint">{{ item.path }}</span>
                </CommandItem>
              </CommandGroup>
            </CommandPage>

            <CommandPage value="preferences">
              <CommandGroup class="menu-zone__page" :data-direction="page_direction">
                <CommandGroupLabel>Preferences</CommandGroupLabel>
                <CommandItem
                  v-for="item in preference_items"
                  :key="item.value"
                  :value="item.value"
                  :disabled="item.disabled">
                  <CommandItemIcon>
                    <component :is="item.icon" aria-hidden="true" />
                  </CommandItemIcon>
                  <CommandItemText>{{ item.label }}</CommandItemText>
                </CommandItem>
                <p
                  v-if="install_hint"
                  class="menu-zone__note"
                  role="status">
                  {{ install_hint }}
                </p>
              </CommandGroup>
            </CommandPage>
          </CommandList>
        </Command>
        </DrawerContent>
      </Drawer>
    </div>
  </div>
</template>
