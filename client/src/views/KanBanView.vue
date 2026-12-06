<script setup>
import KanCard from '@/components/KanCard.vue'
import KanTask from '@/components/KanTask.vue'
import { useRoute } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import draggable from 'vuedraggable'
import KanModal from '@/components/ui/KanModal.vue'
import api from '@/services/api.js'
import KanButton from '@/components/ui/KanButton.vue'

const todos = ref([])
const progresses = ref([])
const dones = ref([])
const isModalOpen = ref(false)
const name = ref('')
const category = ref('')
const route = useRoute()
const btnLoading = ref(false)

const categories = ref([])

const projectId = route.params.id // reads "1" from /project/1/kanban

const getTodos = async () => {
  try {
    const { data } = await api.get(`/api/task/todo/${projectId}`)
    todos.value = data
  } catch (error) {
    console.log(error)
  }
}

const getProgresses = async () => {
  try {
    const { data } = await api.get(`/api/task/progress/${projectId}`)
    progresses.value = data
  } catch (error) {
    console.log(error)
  }
}

const getDones = async () => {
  try {
    const { data } = await api.get(`/api/task/done/${projectId}`)
    dones.value = data
  } catch (error) {
    console.log(error)
  }
}

// post request
const createTask = async () => {
  if (!name.value.trim() || !category.value.trim()) return // guard against empty
  btnLoading.value = true
  try {
    const { data } = await api.post(`/api/task/${projectId}`, {
      title: name.value.trim(),
      category: category.value.trim(),
      status: 'todo',
    })
    todos.value.push(data)
    name.value = ''
    category.value = ''
    toggleModal()
  } catch (error) {
    console.log(error)
  } finally {
    btnLoading.value = false
  }
}

// put req
const update = async (id, stat) => {
  try {
    await api.put(`/api/task/${id}`, { status: stat })
  } catch (error) {
    console.log(error)
  }
}

// delete request
const deleteTheTask = async (id, arrayName) => {
  try {
    await api.delete(`/api/task/${id}`)
    if (arrayName === 'todos') {
      todos.value = todos.value.filter((task) => task.id !== id)
    } else if (arrayName === 'progresses') {
      progresses.value = progresses.value.filter((task) => task.id !== id)
    } else if (arrayName === 'dones') {
      dones.value = dones.value.filter((task) => task.id !== id)
    }
  } catch (error) {
    console.log(error)
  }
}

const getAllCategories = async () => {
  try {
    const { data } = await api.get('/api/category')
    console.log('CATEGORIES: ', data)
    categories.value = data
  } catch (error) {
    console.log(error)
  }
}

onMounted(async () => {
  await getTodos()
  await getProgresses()
  await getDones()
  await getAllCategories()
})

const toggleModal = () => {
  isModalOpen.value = !isModalOpen.value
}

const handleDrop = async (list, status, event) => {
  const droppedTask = list[event.newIndex]
  if (!droppedTask) return

  droppedTask.status = status
  await update(droppedTask.id, status)
}

// computed properties for count
const todosCount = computed(() => todos.value.length)
const progressesCount = computed(() => progresses.value.length)
const donesCount = computed(() => dones.value.length)

const isSubmitDisabled = computed(() => !name.value.trim() || !category.value.trim())
</script>

<template>
  <div class="px-3 md:px-6">
    <header class="flex justify-end mb-4 mx-2">
      <KanButton @click="toggleModal" :btnTitle="'+New Task'" />
    </header>
    <div class="grid grid-cols-3 justify-center gap-6 w-full px-2">
      <KanModal :isOpen="isModalOpen" :title="'Task'" @close="toggleModal">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-medium text-text-secondary">Task title</label>
          <input
            type="text"
            placeholder="Task title"
            class="w-full bg-bg-raised border border-bg-border text-text-primary placeholder:text-text-muted text-sm px-3.5 py-2.5 rounded-btn focus:outline-none focus:border-accent focus:shadow-input transition-all duration-150"
            v-model="name"
          />
          <!-- <label class="text-xs font-medium text-text-secondary">Task category</label> -->
          <!-- <input
            type="text"
            placeholder="Task category"
            class="w-full bg-bg-raised border border-bg-border text-text-primary placeholder:text-text-muted text-sm px-3.5 py-2.5 rounded-btn focus:outline-none focus:border-accent focus:shadow-input transition-all duration-150"
            v-model="category"
          /> -->
          <label class="text-xs font-medium text-text-secondary">Task category</label>
          <select
            v-model="category"
            class="w-full bg-bg-raised border border-bg-border text-text-primary text-sm px-3.5 py-2.5 rounded-btn cursor-pointer focus:outline-none focus:border-accent focus:shadow-input transition-all duration-150"
          >
            <option value="" disabled>Select a category</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.name">
              {{ cat.name }}
            </option>
          </select>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-medium text-text-secondary">Description</label>
            <textarea
              placeholder="Task Description (Optional)"
              rows="3"
              class="w-full bg-bg-raised border border-bg-border text-text-primary placeholder:text-text-muted text-sm px-3.5 py-2.5 rounded-btn resize-none focus:outline-none focus:border-accent focus:shadow-input transition-all duration-150"
            />
          </div>
          <KanButton
            :loading="btnLoading"
            :isDisabled="isSubmitDisabled"
            @click="createTask"
            :btnTitle="'Submit'"
          />
        </div>
      </KanModal>
      <KanCard :title="'ToDo'" :count="todosCount">
        <draggable
          v-model="todos"
          item-key="id"
          group="tasks"
          @add="(e) => handleDrop(todos, 'todo', e)"
        >
          <template #item="{ element: task }">
            <KanTask
              :title="task.title"
              :status="task.status"
              :category="task.category"
              @delete="deleteTheTask(task.id, 'todos')"
            />
          </template>
        </draggable>
      </KanCard>
      <KanCard :title="'Progress'" :count="progressesCount">
        <draggable
          v-model="progresses"
          item-key="id"
          group="tasks"
          @add="(e) => handleDrop(progresses, 'progress', e)"
        >
          <template #item="{ element: task }">
            <KanTask
              :title="task.title"
              :status="task.status"
              :category="task.category"
              @delete="deleteTheTask(task.id, 'progresses')"
            />
          </template>
        </draggable>
      </KanCard>
      <KanCard :title="'Done'" :count="donesCount">
        <draggable
          v-model="dones"
          item-key="id"
          group="tasks"
          @add="(e) => handleDrop(dones, 'done', e)"
        >
          <template #item="{ element: task }">
            <KanTask
              :title="task.title"
              :status="task.status"
              :category="task.category"
              @delete="deleteTheTask(task.id, 'dones')"
            />
          </template>
        </draggable>
      </KanCard>
    </div>
  </div>
</template>
