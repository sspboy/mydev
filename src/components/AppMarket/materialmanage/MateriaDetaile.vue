<!--

当前组件：：素材详情组件

支持在素材上传试图文件》》》历史记录中》》》查看图片素材详情》》查看视频素材详情；

支持查看图片素材详情、视频素材详情；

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

    <!-- 加载状态 -->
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

            <!-- 状态 素材不存在 -->

            <div class="leading-loose mt-2 mb-2 text-gray-700">素材名称：{{ PAGEDATA.videodetaile.materil_name }}</div>
              
              <!-- 审核通过 视频 -->
              <div               
                v-if="PAGEDATA.videodetaile.audit_status === 3"
                
                class="flex justify-center items-center tips">
                <!-- 视频封面 -->
                <img 
                  class="rounded-md cursor-pointer"
                  :src="PAGEDATA.videodetaile.video_info.video_cover_url"
                  width="100%"
                  @click="MetariaDetaile.playvideo"
                  />
              </div>

              <!-- 审核 拒绝 -->
              <div 
                v-else-if="PAGEDATA.videodetaile.audit_status === 4" 
                
                class="flex justify-center items-center tips">
                
                <p class="text-center">
                  <h3>审核拒绝</h3>
                  {{ PAGEDATA.videodetaile.audit_reject_desc }}
                </p>

              </div>

               <!-- 待审核 -->
              <div 
                v-else-if="PAGEDATA.videodetaile.audit_status === 1" 
                
                class="flex justify-center items-center tips">
                
                <p class="text-center"><h3>待审核</h3></p>

              </div>

              <!-- 审核中 -->
              <div 
                v-else-if="PAGEDATA.videodetaile.audit_status === 2" 
                
                class="flex justify-center items-center tips">
                
                <p class="text-center"><h3>审核中</h3></p>

              </div>

            <div class="leading-loose mt-6 mb-2 text-gray-700">
              视频信息 ID：              
              <a-typography-paragraph :copyable="{ tooltip: true }" class="leading-loose text-base">
                {{ PAGEDATA.videodetaile.material_id }}
              </a-typography-paragraph>
            </div>
              <div class="leading-loose mt-2 mb-2 text-base text-gray-500">
                <span class="text-gray-700 mr-10">长：{{ PAGEDATA.videodetaile.video_info.width }} px </span>
                <span class="text-gray-700 mr-10">宽：{{ PAGEDATA.videodetaile.video_info.height }} px</span>
              </div>
              <div class="leading-loose mt-2 mb-2 text-base text-gray-500">
                <span class="text-base text-gray-700 mr-10">格式：{{ PAGEDATA.videodetaile.video_info.format }} </span>
                <span class="text-base text-gray-700 mr-10">类型：{{ PAGEDATA.videodetaile.material_type }}</span>
                <span class="text-base text-gray-700">大小：{{ PAGEDATA.videodetaile.size }} kb</span>
              </div>

            
            <!-- <div class="leading-loose mt-2 mb-2 text-base text-gray-500">所属文件夹ID：{{ PAGEDATA.videodetaile.folder_id }}</div> -->
            <!-- <div class="leading-loose mt-2 mb-2 text-base text-gray-700">源头地址：</div>
            <a-typography-paragraph :copyable="{ tooltip: true }" class="leading-loose text-base">
              
              <div class="leading-loose text-base text-gray-700 truncate" style="width: 80%;float: left;">
                {{ PAGEDATA.videodetaile.origin_url }}
              </div>
            </a-typography-paragraph> -->

            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">
              <!-- 视频状态 0-待下载；1-有效； 4-在回收站中；-->
              <span class="mr-10">
                  视频状态：
                <template v-if="PAGEDATA.videodetaile.operate_status === 0"><a-tag color="#666">待下载</a-tag></template>
                <template v-else-if="PAGEDATA.videodetaile.operate_status === 1"><a-tag color="#87d068">有效</a-tag></template>
                <template v-else-if="PAGEDATA.videodetaile.operate_status === 4"><a-tag color="#f50">在回收站中</a-tag></template>
              </span>
              <!--视频审核状态 1-待审核 2-审核中 3-通过 4-拒绝；注意：只有AuditStatus=3时ByteUrl才会返回；-->
              <span class="ml-10">
                审核状态：
                <template v-if="PAGEDATA.videodetaile.audit_status === 1"><a-tag color="#666">待审核</a-tag></template>
                <template v-else-if="PAGEDATA.videodetaile.audit_status === 2"><a-tag color="#999999">审核中</a-tag></template>
                <template v-else-if="PAGEDATA.videodetaile.audit_status === 3"><a-tag color="#87d068">通过</a-tag></template>
                <template v-else-if="PAGEDATA.videodetaile.audit_status === 4"><a-tag color="#f50">拒绝</a-tag></template>
              </span>

            </div>
            
            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">
              <template v-if="PAGEDATA.videodetaile.audit_status === 4">
                审核失败原因：<a-tag color="error">{{ PAGEDATA.videodetaile.audit_reject_desc }}</a-tag>
              </template>
            </div>

            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">播放地址：</div>
            <a-typography-paragraph :copyable="{ tooltip: true }" class="leading-loose text-base">
              <div class="leading-loose text-base text-gray-700 truncate" style="width: 80%;float: left;">
                {{ PAGEDATA.videodetaile.MainUrl }}
              </div>
            </a-typography-paragraph>

            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">
              创建时间：{{ PAGEDATA.videodetaile.create_time }} 
              更新时间：{{ PAGEDATA.videodetaile.update_time }}
            </div>
            
        </div>
        
    </template>







    <!--图片素材 详情 开始-->
    <template v-else-if="PAGEDATA.type === 'image'">

        <!-- 状态 素材不存在 -->
        <div style="word-break: break-all;width: 100%;height: 100%;">
            
          <div class="leading-loose mt-2 mb-2 text-gray-700">素材名称：{{ PAGEDATA.imagedetaile.materil_name }}</div>
            <!-- 审核通过的图片 -->
            <div
              v-if="PAGEDATA.imagedetaile.audit_status === 3"
              class="flex justify-center" >
              <a-image 
                class="rounded-md cursor-pointer "
                :src="PAGEDATA.imagedetaile.byte_url"
                height="300px">
              </a-image>
            </div>

            <!-- 审核未通过的图片 -->
            <div
              v-else-if="PAGEDATA.imagedetaile.audit_status === 4"
              class="flex justify-center" >
              <p><h3>审核拒绝</h3>{{ PAGEDATA.imagedetaile.audit_reject_desc }}</p>
            </div>

            <!-- 待审核图片 -->
            <div
              v-else-if="PAGEDATA.imagedetaile.audit_status === 1"
              class="flex justify-center" >
              <p><h3>待审核</h3></p>
            </div>

            <!-- 审核中图片 -->
            <div
              v-else-if="PAGEDATA.imagedetaile.audit_status === 2"
              class="flex justify-center" >
              <p><h3>审核中</h3></p>
            </div>
            

            <div class="leading-loose mt-10 mb-2 text-gray-700">
              图片信息 ID：             
              <a-typography-paragraph :copyable="{ tooltip: true }" class="leading-loose text-base">
                <span>{{ PAGEDATA.imagedetaile.material_id }}</span>
              </a-typography-paragraph>
            </div>
            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">
              <span class="mr-10">长：{{ PAGEDATA.imagedetaile.photo_info.width }} px</span>
              <span class="mr-10">宽：{{ PAGEDATA.imagedetaile.photo_info.height }} px</span>
            </div>

            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">
              <span class="mr-10">格式：{{ PAGEDATA.imagedetaile.photo_info.format }}</span>
              <span class="mr-10">类型：{{ PAGEDATA.imagedetaile.material_type }}</span>
              <span class="mr-10">大小：{{ PAGEDATA.imagedetaile.size }} kb</span>
            </div>

            <!-- 所属文件夹ID：{{ PAGEDATA.imagedetaile.folder_id }} -->
             
            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">

              <!--素材状态，0-待下载；1-有效； 4-在回收站中；-->
              <span>
                图片状态：
                <template v-if="PAGEDATA.imagedetaile.operate_status === 0"><a-tag color="#999">待下载</a-tag></template>
                <template v-else-if="PAGEDATA.imagedetaile.operate_status === 1"><a-tag color="#87d068">有效</a-tag></template>
                <template v-else-if="PAGEDATA.imagedetaile.operate_status === 4"><a-tag color="#f50">在回收站中</a-tag></template>
              </span>

              <!--审核状态 1-待审核 2-审核中 3-通过 4-拒绝；注意：只有AuditStatus=3时ByteUrl才会返回；-->
              <span class="ml-10">
                审核状态：
                <template v-if="PAGEDATA.imagedetaile.audit_status === 1"><a-tag color="#999">待审核</a-tag></template>
                <template v-else-if="PAGEDATA.imagedetaile.audit_status === 2"><a-tag color="#999">审核中</a-tag></template>
                <template v-else-if="PAGEDATA.imagedetaile.audit_status === 3"><a-tag color="#87d068">通过</a-tag></template>
                <template v-else-if="PAGEDATA.imagedetaile.audit_status === 4"><a-tag color="#f50">拒绝</a-tag></template>
              </span>
            
            </div>

            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">

              <template v-if="PAGEDATA.imagedetaile.audit_status === 4">
                审核失败原因：{{ PAGEDATA.imagedetaile.audit_reject_desc }}
              </template>

            </div>

            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">源头地址：</div>
            
             <a-typography-paragraph :copyable="{ tooltip: true }" class="leading-loose text-base">
              
              <div class="leading-loose text-base text-gray-700 truncate" style="width: 80%;float: left;">
                {{ PAGEDATA.imagedetaile.origin_url }}
              </div>
            </a-typography-paragraph>

            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">素材地址：</div>
             <a-typography-paragraph :copyable="{ tooltip: true }" class="leading-loose text-base">
              <div class="leading-loose text-base text-gray-700 truncate" style="width: 80%;float: left;">
                {{ PAGEDATA.imagedetaile.byte_url }}
              </div>
            </a-typography-paragraph>


            <div class="leading-loose mt-2 mb-2 text-base text-gray-700">创建时间：{{ PAGEDATA.imagedetaile.create_time }} 更新时间：{{ PAGEDATA.imagedetaile.update_time }}</div>

        </div>
    </template>



    <!--素材 不存在 -->
    <div 
      v-else-if="PAGEDATA.type === 'No_exist'" 
      style="height: 100%;width: 100%;text-align: center;display: flex;
          align-items: center;      /* 垂直居中 */
          justify-content: center;  /* 水平也居中，不需要可删 */">
          
          <div style="width: 150px;height: 50px;">
            <CloseCircleOutlined style="font-size: 30px;margin-bottom: 20px;"/>
          <p>素材不存在</p>
          </div>
                
        </div>
  </a-drawer>

</template>

<script>
import { defineComponent, ref, computed, watch, onMounted, reactive,onUnmounted } from 'vue'
import { CloseCircleOutlined } from '@ant-design/icons-vue';
// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

export default defineComponent({
  name: '素材详情',
  
  components: {
    CloseCircleOutlined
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

      // console.log('异步组件已挂载', props.data.item)

      let type = props.data.item.type;
      let m_id =  props.data.item.m_id;

      if(type === 'image/jpeg' || type === 'image/png' || type === 'image/webp' || type === 'image/gif' || type === 'Net_image'){// 判断图片: Net_image, Net_video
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
            let code = res.data.code;

            if(code === 10000){// 加载成功 code === 10000
              let material_info = res.data.data.material_info;
              PAGEDATA.imagedetaile = material_info
              PAGEDATA.type = 'image'
              console.log(material_info)
            }else if(code === 40004){// 素材不存在 code === 40004
              // tool.Fun_.message('info','素材不存在,请检查素材是否已删除。')
              PAGEDATA.type = 'No_exist'
            }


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

            let code = res.data.code;

            console.log('视频详情', res)

            if(code === 10000){// 加载成功 code === 10000

              let material_info = res.data.data.material_info;

              PAGEDATA.videodetaile = material_info;

              return {material_info}

            }else if(code === 40004){// 素材不存在 code === 40004

                PAGEDATA.type = 'No_exist'

                return Promise.reject(new Error('1')); // 关键：中断后续链路
            }

            

          }).then(({material_info})=>{ // 加载视频文件详情
            
            let v_id = material_info.video_info.vid;
            let audit_status = material_info.audit_status; // 审核状态1-待审核 2-审核中 3-通过 4-拒绝；注意：只有AuditStatus=3时ByteUrl才会返回；
            let operate_status = material_info.operate_status; // 素材状态，0-待下载；1-有效； 4-在回收站中；


            // 审核通过+状态有效
            if(audit_status === 3 && operate_status === 1){
              
              return axios.post(API.AppSrtoreAPI.material.batchgetvideodetaile,{

                "vid_list":[v_id]// 视频id列表

              })

            }else{
              
              PAGEDATA.type = 'video';

              return Promise.reject(new Error('2')); // 关键：中断后续链路
            
            }
            
          }).then((res)=>{

            let MainUrl = Object.values(res.data.data.success_map)[0].MainUrl;

            console.log('视频素材详情', PAGEDATA.videodetaile)

            PAGEDATA.videodetaile.MainUrl = MainUrl;

            PAGEDATA.type = 'video';


          }).catch((error)=>{

            if (error.message === '1'){
              // tool.Fun_.message('error', '素材不存在,请检查素材是否已删除。');
            }else if(error.message === '2'){
              // tool.Fun_.message('info','视频审核未通过或状态无效')
            }else{
              tool.Fun_.message('info','加载视频出错,联系客服人员')
            }

          })
        },

        // 新开页面0播放视频
        playvideo:()=>{
          // 播放视频
          window.open(PAGEDATA.videodetaile.MainUrl, '_blank');
        }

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
.tips{width: 100%;height: 200px;overflow: hidden;background-color: #f5f5f5;}
</style>
