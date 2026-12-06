<script setup>
import { useAuthStore } from '@/stores/authStore.js'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useThemeStore } from '@/stores/themeStore'
import ShinkoLogo from '@/components/ui/ShinkoLogo.vue'
import KanButton from '@/components/ui/KanButton.vue'

const authStore = useAuthStore()
const router = useRouter()
const themeStore = useThemeStore()
const { user, isLoggedIn } = storeToRefs(authStore)

const handleLogout = async () => {
  await authStore.logout()
  router.push('/')
}
</script>

<template>
  <nav
    class="bg-bg-base sticky top-0 z-50 flex w-full items-center justify-between gap-3 px-3 py-2 sm:px-6"
  >
    <RouterLink :to="{ name: 'Home' }" class="shrink-0">
      <div class="flex items-center gap-2">
        <ShinkoLogo :width="'40px'" />
        <span
          class="font-display text-text-primary text-xl leading-none font-semibold tracking-tight sm:text-3xl"
        >
          shinko
        </span>
      </div>
    </RouterLink>

    <div class="flex min-w-0 items-center gap-1 sm:gap-3">
      <a
        href="https://github.com/yusuf-codes10/shinko"
        aria-label="GitHub repository"
        class="inline-flex size-9 shrink-0 items-center justify-center"
      >
        <i class="fa-brands fa-github"></i>
      </a>

      <button
        type="button"
        @click="themeStore.toggleTheme"
        aria-label="Toggle theme"
        class="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center"
      >
        <i :class="themeStore.light ? 'fa-solid fa-moon' : 'fa-solid fa-sun'"></i>
      </button>

      <template v-if="isLoggedIn">
        <RouterLink :to="`/${user?.username}`" class="min-w-0">
          <span class="block max-w-24 truncate sm:max-w-48">{{ user?.username }}</span>
        </RouterLink>
        <button
          type="button"
          class="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center sm:w-auto"
          aria-label="Log out"
          @click="handleLogout"
        >
          <i class="fa-solid fa-right-from-bracket sm:hidden"></i>
          <span class="hidden sm:inline">logout</span>
        </button>
      </template>

      <RouterLink v-else :to="{ name: 'Register' }" class="shrink-0">
        <KanButton :btnTitle="'Log In'" type="submit" />
      </RouterLink>
    </div>
  </nav>
</template>
