<script lang="ts" setup>
import { useToast } from '@wot-ui/ui/components/wd-toast'
import { onUnmounted } from 'vue'
import { HTTP_ERROR_TOAST_EVENT } from '@/http/tools/toast'

const toast = useToast('http-error')

function handleHttpError(message: string) {
  toast.show({
    msg: message,
    position: 'top',
    iconClass: 'close-circle',
    iconColor: '#fa4350',
  })
}

uni.$on(HTTP_ERROR_TOAST_EVENT, handleHttpError)

onUnmounted(() => {
  uni.$off(HTTP_ERROR_TOAST_EVENT, handleHttpError)
})
</script>

<template>
  <wd-toast selector="http-error" />
  <slot />
</template>
