<script setup>
import KanProject from '@/components/KanProject.vue'
import { ref, onMounted, computed } from 'vue'
import KanModal from '@/components/ui/KanModal.vue'
import AddNewProject from '@/components/ui/AddNewProject.vue'
import KanButton from '@/components/ui/KanButton.vue'
import { useAuthStore } from '@/stores/authStore.js'
import api from '@/services/api.js'
import GhostButton from '@/components/ui/GhostButton.vue'

const projects = ref([])
const loading = ref(false)
const isModalOpen = ref(false)
const isToDelete = ref(false)
const name = ref('')
const description = ref('')
const authStore = useAuthStore()
const btnLaoding = ref(false)

const getProjects = async () => {
  loading.value = true
  try {
    const { data } = await api.get('/api/projects')
    projects.value = data
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const createNewProject = async () => {
  btnLaoding.value = true
  try {
    const { data } = await api.post('/api/projects', {
      name: name.value,
      description: description.value,
    })
    projects.value.push(data)
    toggleModal()
  } catch (error) {
    console.log(error)
  } finally {
    btnLaoding.value = false
  }
}

// show the confirmation modal
const showDeleteModal = () => {
  isToDelete.value = !isToDelete.value
}

// delete request
const deleteProject = async () => {}

const toggleModal = () => {
  isModalOpen.value = !isModalOpen.value
}

// const checkedProjectName = computed(() => !!newProjectName.value)

const isSubmitDisabled = computed(() => !name.value)

onMounted(async () => {
  await getProjects()
})

// ? FIXME: debug this
onMounted(() => {
  console.log(`username is ${authStore.user?.username}`)
  console.log(`user id is ${authStore.user?.id}`)
  console.log(`user is ${authStore.user}`)
})
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl px-3 md:px-6">
    <KanModal :title="'Project'" :isOpen="isModalOpen" @close="toggleModal">
      <div class="flex flex-col gap-1.5">
        <label class="text-xs font-medium text-text-secondary">Project name</label>
        <input
          type="text"
          placeholder="e.g. Design System v3"
          class="w-full bg-bg-raised border border-bg-border text-text-primary placeholder:text-text-muted text-sm px-3.5 py-2.5 rounded-btn focus:outline-none focus:border-accent focus:shadow-input transition-all duration-150"
          v-model="name"
        />
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-medium text-text-secondary">Description</label>
          <textarea
            placeholder="What's this project about?"
            rows="3"
            class="w-full bg-bg-raised border border-bg-border text-text-primary placeholder:text-text-muted text-sm px-3.5 py-2.5 rounded-btn resize-none focus:outline-none focus:border-accent focus:shadow-input transition-all duration-150"
            v-model="description"
          />
        </div>
        <KanButton
          :loading="btnLaoding"
          :isDisabled="isSubmitDisabled"
          @click="createNewProject"
          :btnTitle="'Submit'"
        />
      </div>
    </KanModal>

    <!-- confirm delete modal -->
    <KanModal :isOpen="isToDelete" @close="showDeleteModal">
      <div class="flex flex-col gap-1.5">
        <h1>Are you sure you want to delete this project?</h1>
        <div class="flex justify-between items-center gap-2">
          <KanButton :loading="btnLaoding" @click="deleteProject" :btnTitle="'Confirm'" />
          <GhostButton @click="showDeleteModal" :btnTitle="'Cancel'" />
        </div>
      </div>
    </KanModal>
    <AddNewProject @click="toggleModal" />
    <div v-if="loading">
      <h2>Loading...</h2>
    </div>
    <KanProject
      v-else
      @click="console.log(project.updated_at)"
      v-for="project in projects"
      @delete="showDeleteModal"
      :key="project.id"
      :id="project.id"
      :name="project.name"
      :description="project.description"
      :completedTasks="project.completed_count"
      :allTasks="project.total_count"
      :updatedAt="project.updated_at"
    />
  </div>
</template>
