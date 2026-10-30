<!--
素材详情组件
支持查看图片素材详情、视频素材详情
-->
<template>
<!--素材详情 开始-->
  <a-drawer
    v-model:open="props.data.open"
    class="custom-class"
    root-class-name="root-class-name"
    :root-style="{ color: 'blue' }"
    width="400"
    style="color: #999;"
    title="素材详情"
    placement="right"
    @close="console.log('关闭抽屉')"
  >

    <template v-if="PAGEDATA.type === undefined">

        <!--
            展示 页面loading
            接口加载成功后，切换至对应的显示状态 视频 图片 素材
        -->
        <div style="height: 100%;width: 100%;text-align: center;display: flex;
                align-items: center;      /* 垂直居中 */
                justify-content: center;  /* 水平也居中，不需要可删 */">
                <div style="width: 150px;height: 50px; background-color: aqua;">
                    <a-spin /> loading...
                </div>
        </div>
            

    </template>





    <!--视频素材 详情 开始-->
    <template v-else-if="PAGEDATA.type === 'video'">

        <div style="word-break: break-all;width: 100%;height: 100%;">
            <p>视频素材</p>
            <p>素材ID：{{ PAGEDATA.seach_video.material_id }}</p>
            <p>所属文件夹ID：{{ PAGEDATA.seach_video.folder_id }}</p>
            <p>素材名称：{{ PAGEDATA.seach_video.materil_name }}</p>
            <p>素材地址：{{ PAGEDATA.seach_video.origin_url }}</p>
            <p>素材类型：{{ PAGEDATA.seach_video.material_type }}</p>
            <p>状态：{{ PAGEDATA.seach_video.operate_status }}</p>
            <p>审核状态：{{ PAGEDATA.seach_video.audit_status }}</p>
            <p>审核失败原因：{{ PAGEDATA.seach_video.audit_reject_desc }}</p>
            <p>文件大小：{{ PAGEDATA.seach_video.size }} kb</p>
            <p>素材名称：{{ PAGEDATA.seach_video.materil_name }}</p>
            <p>素材地址：{{ PAGEDATA.seach_video.byte_url }}</p>
            <p>图片信息</p>
            <p>长：{{ PAGEDATA.seach_video.video_info.width }} px</p>
            <p>宽：{{ PAGEDATA.seach_video.video_info.height }} px</p>
            <p>图片格式：{{ PAGEDATA.seach_video.video_info.format }}</p>
            <p>创建时间：{{ PAGEDATA.seach_video.create_time }}</p>
            <p>更新时间：{{ PAGEDATA.seach_video.update_time }}</p>
            <video
                :key="PAGEDATA.seach_video.material_id"
                controls
                preload="metadata"
                width="100%"
            >
                <source :src="PAGEDATA.seach_video.origin_url" type="video/mp4">
                您的浏览器不支持视频播放。
            </video>
        </div>
        
    </template>







    <!--图片素材 详情 开始-->
    <template v-else-if="PAGEDATA.type === 'image'">

        <div style="word-break: break-all;width: 100%;height: 100%;">
            <img :src="PAGEDATA.seach_photo.byte_url" width="100%"></img>
            <p>素材ID：{{ PAGEDATA.seach_photo.material_id }}</p>
            <p>所属文件夹ID：{{ PAGEDATA.seach_photo.folder_id }}</p>
            <p>素材源地址：{{ PAGEDATA.seach_photo.origin_url }}</p>
            <p>素材类型：{{ PAGEDATA.seach_photo.material_type }}</p>
            <p>状态：{{ PAGEDATA.seach_photo.operate_status }}</p>
            <p>审核状态：{{ PAGEDATA.seach_photo.audit_status }}</p>
            <p>审核失败原因：{{ PAGEDATA.seach_photo.audit_reject_desc }}</p>
            <p>文件大小：{{ PAGEDATA.seach_photo.size }} kb</p>
            <p>素材名称：{{ PAGEDATA.seach_photo.materil_name }}</p>
            <p>素材地址：{{ PAGEDATA.seach_photo.byte_url }}</p>
            <p>图片信息</p>
            <p>长：{{ PAGEDATA.seach_photo.photo_info.width }} px</p>
            <p>宽：{{ PAGEDATA.seach_photo.photo_info.height }} px</p>
            <p>图片格式：{{ PAGEDATA.seach_photo.photo_info.format }}</p>
            <p>创建时间：{{ PAGEDATA.seach_photo.create_time }}</p>
            <p>更新时间：{{ PAGEDATA.seach_photo.update_time }}</p>
        </div>

    </template>



    <!-- <a-layout-footer class="footerStyle">

        <a-button type="dashed" 
        @click="props.data.open = false" >
        关闭
        </a-button>
  
    </a-layout-footer> -->
    
  
  </a-drawer>

</template>

<script>
import { defineComponent, ref, computed, watch, onMounted, reactive,onUnmounted } from 'vue'

export default defineComponent({
  name: '素材详情',
  
  components: {
    
  },
  
  props: {
    data: {
      type: Object,
    //   required: true,
      default: () => ({})
    },
  },
  
  emits: ['update', 'change'],
  
  setup(props, { emit, attrs, slots, expose }) {

    // 响应式数据
    const count = ref(0)
    const title = ref('发货方式设置')

    const PAGEDATA = reactive({
        open:props.data.open,
        type:undefined, // undefind 加载状态 video 视频内容 image 图片内容
    })

    onMounted(() => {
        console.log('异步组件已挂载',props.data)
    })

    onUnmounted(() => {
        console.log('异步组件已卸载，清理资源')
    })

    // 如果是图片 显示图片详情
    const MetariaImage = reactive({

        // 加载图片素材详情

    })

    // 如果是视频 显示视频详情：带视频播放器
    const MetariaVideo = reactive({
        // 加载视频素材详情
    })



    




    
    // 计算属性
    const displayTitle = computed(() => {
      return `${title.value} - ${props.data2 || '默认'}`
    })
    
    // 方法
    const handleClick = () => {
      count.value++
      emit('update', { count: count.value, data: props.data })
    }
    
    // 监听器
    watch(() => props.data, (newVal, oldVal) => {
      console.log('data changed:', newVal)
    }, { deep: true })
    
    // 生命周期
    onMounted(() => {
      console.log('模板名称 组件已挂载')
    })
    
    // 暴露给父组件的方法
    expose({
      reset: () => { count.value = 0 }
    })
    
    return {
        PAGEDATA,
        props,


      count,
      title,
      displayTitle,
      handleClick
    }
  }
})
</script>

<style scoped>
.delivery-method {
  padding: 16px;
  border: 1px solid #eee;

}
</style>