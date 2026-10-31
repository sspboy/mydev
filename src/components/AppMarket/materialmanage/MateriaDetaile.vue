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
                <div style="width: 150px;height: 50px;">
                    <a-spin />
                </div>
        </div>
            

    </template>





    <!--视频素材 详情 开始-->
    <template v-else-if="PAGEDATA.type === 'video'">

        <div style="word-break: break-all;width: 100%;height: 100%;">
            <p>视频素材:</p>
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

          <!--审核中-->
          <!--审核 通过-->
          <!--审核 驳回-->

          
            {{ PAGEDATA.imagedetaile.material_id }}
            <img :src="PAGEDATA.imagedetaile.byte_url" width="100%"></img>
            <p>素材ID：{{ PAGEDATA.imagedetaile.material_id }}</p>
            <p>所属文件夹ID：{{ PAGEDATA.imagedetaile.folder_id }}</p>
            <p>素材源地址：{{ PAGEDATA.imagedetaile.origin_url }}</p>
            <p>素材类型：{{ PAGEDATA.imagedetaile.material_type }}</p>
            <p>状态：{{ PAGEDATA.imagedetaile.operate_status }}</p>
            <p>审核状态：{{ PAGEDATA.imagedetaile.audit_status }}</p>
            <p>审核失败原因：{{ PAGEDATA.imagedetaile.audit_reject_desc }}</p>
            <p>文件大小：{{ PAGEDATA.imagedetaile.size }} kb</p>
            <p>素材名称：{{ PAGEDATA.imagedetaile.materil_name }}</p>
            <p>素材地址：{{ PAGEDATA.imagedetaile.byte_url }}</p>
            <p>图片信息</p>
            <p>长：{{ PAGEDATA.imagedetaile.photo_info.width }} px</p>
            <p>宽：{{ PAGEDATA.imagedetaile.photo_info.height }} px</p>
            <p>图片格式：{{ PAGEDATA.imagedetaile.photo_info.format }}</p>
            <p>创建时间：{{ PAGEDATA.imagedetaile.create_time }}</p>
            <p>更新时间：{{ PAGEDATA.imagedetaile.update_time }}</p>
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
// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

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

    const tool = new TOOL.TOOL()// 工具方法
    const API = new utils.A_Patch()// 请求接口地址合集

    const PAGEDATA = reactive({
        open:props.data.open,
        type:undefined, // undefind 加载状态 video 视频内容 image 图片内容；
        imagedetaile:{},// 图片详情数据
        videodetaile:{},// 视频详情数据
    })

    // 生命周期
    onMounted(() => {

      console.log('异步组件已挂载', props.data.item)

      let type = props.data.item.type;
      let m_id =  props.data.item.m_id;

      console.log('素材类型', type, m_id)

      if(type === 'image/jpeg'){// 判断图片: Net_image, Net_video
        MetariaDetaile.loadimageinfo(m_id);
      }else{// 判断是否视频
        MetariaDetaile.loadvideoinfo(m_id);
      }

    })

    onUnmounted(() => {

      console.log('异步组件已卸载，清理资源')

    })

    // 如果是图片 显示图片详情
    const MetariaDetaile = reactive({

        // 加载图片素材详情
        loadimageinfo:(m_id)=>{

          axios.post(API.AppSrtoreAPI.material.detaile,{

              "material_id":m_id

          }).then((res)=>{

            let material_info = res.data.data.material_info;
            PAGEDATA.imagedetaile = material_info
            PAGEDATA.type = 'image'
            console.log(material_info)

            // 加载成功

            // 加载失败

          }).catch((error)=>{

            tool.Fun_.message('error','加载图片出错,联系客服人员。')

            // 服务请求报错。

          })


        },

        // 加载视频素材详情
        loadvideoinfo:(m_id)=>{

          // batchgetvideodetaile
          axios.post(API.AppSrtoreAPI.material.detaile,{
              
            "material_id":m_id// 视频id列表

          }).then((res)=>{

            console.log(res)

          }).catch((error)=>{

          })
        },


    })



    





    


    
    
    

    
    // 监听器
    watch(() => props.data, (newVal, oldVal) => {
      console.log('data changed:', newVal)
    }, { deep: true })
    
    // 暴露给父组件的方法
    expose({
      reset: () => { count.value = 0 }
    })

    
    return {

      PAGEDATA,
      props,
      MetariaDetaile,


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
