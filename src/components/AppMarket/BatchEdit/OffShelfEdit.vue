<template>
  <div class="edit-form-box">
    <h3 class="font_size_12" style="margin-bottom: 12px;">编辑下架</h3>
    <a-form layout="vertical" class="font_size_12">
      <a-form-item label="下架状态">
        <a-radio-group v-model:value="form.status">
          <a-radio value="1">立即下架</a-radio>
          <a-radio value="2">定时下架</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item v-if="form.status === '2'" label="定时下架时间">
        <a-date-picker v-model:value="form.time" show-time placeholder="选择时间" />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" size="small">保存修改</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>
<script>
import { reactive } from 'vue';
export default {
  name: 'OffShelfEdit',
  setup() {
    const form = reactive({ status: '1', time: undefined });
    return { form };
  }
}
</script>
<style scoped>
.edit-form-box {
  background: #fff;
  padding: 16px;
}
</style>
