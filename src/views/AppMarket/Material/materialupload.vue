<template>
<!--内容部分 菜单 右侧列表 开始-->
<a-layout style="height: 100vh;width: 100vw;">

    <!--head 导航组件  开始-->
    <menu_head />
    <!--head 导航组件  结束-->
    
    
    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout>

        <!--左侧 菜单组件  开始-->
        <a-layout-sider v-model:collapsed="store.state.menu.coll" :trigger="null" collapsible>
          <menu_left :menudata="PAGEDATA.menudata"/> <!--局部组件-->
        </a-layout-sider>
        <!--左侧 菜单组件  结束-->


        <!-- <a-layout-sider style="height: 100%;padding: 6px 4px 0 0;">
          <p>图片操作区域</p>
          <a-button type="">选择本地图片</a-button>
          <a-button type="">选择素材库图片</a-button>
        </a-layout-sider> -->


        <a-layout-content class="content_border" >


          <div style="margin: 16px auto;width: 440px;">

            <div style="margin: 20px 0;">选择文件夹</div>


            <a-upload-dragger
              v-model:fileList="fileList"
              name="file"
              :disabled="OSSUPLOAD.uploaddragger_stats"
              :max-count="2"
              :multiple="true"
              :before-upload="OSSUPLOAD.beforeUpload"
              list-type="picture"
              :progress="OSSUPLOAD.progress"
              action="http://127.0.0.1:5000/oss/uploadImage"
              @change="OSSUPLOAD.handleChange"
              @drop="OSSUPLOAD.handleDrop"
            >
              <p class="ant-upload-drag-icon" style="font-size: 32px;margin-top: 20px;">
                <CloudUploadOutlined />
              </p>
              <p class="ant-upload-text">点击上传或拖住需要上传的素材文件</p>
              <p class="font_size_12">
                支持单个或批量上传 严禁上传公司数据或其他品牌文件
              </p>
              <p class="font_size_12">上传文件数量最大支持20个</p>
              <p class="font_size_12">单个文件上传大小不超过5MB</p>
              <p class="font_size_12">图片支持格式：jpg、png、jpeg、gif</p>
            </a-upload-dragger>
          </div>

        
          <div style="margin: 20px auto;width: 340px;text-align: center;">
            <a-space>
            <a-button type="primary">上传</a-button>
            <a-button type="dashed" @click="OSSUPLOAD.reset">重置</a-button>
          </a-space>
          </div>


        </a-layout-content>

      </a-layout>
  </a-layout>

</template>

<script>
import { computed,ref,reactive,onMounted,h,onUnmounted,defineAsyncComponent } from 'vue';
import { useStore } from 'vuex'
import { CloudUploadOutlined} from '@ant-design/icons-vue';


// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";



export default {
  name: 'Size_optimization',
  components: {
    menu_left,
    menu_head,
    nav_pagination,
    CloudUploadOutlined
  },
  props: {
    data: { type: Object },
  },
  setup(props, ctx) {

    const store = useStore();// 共享数据
    const tool = new TOOL.TOOL()// 工具方法
    const API = new utils.A_Patch()// 请求接口地址合集
    // 组件挂之后---请求数据===============================开始

    // 定义一个函数来处理窗口大小变化 ==
    const handleResize = () => {
      PAGEDATA.innerHeight = window.innerHeight - 180; // 作为表格自适应高度
    };

    const PAGEDATA = reactive({
        title:'素材上传',
        innerHeight: ref(window.innerHeight - 180), // 初始化列表高度
        menudata:{       // 菜单选中配置
            'key':'123',
            'openKeys':'cloudstorage',
            },
        loading:true,         // 列表load状态
        justify:'center',     // 列表内容对齐：loading加载居中设定
        align:'center',       // 列表内容对齐：loading加载居中设定

    })

    // 限制上传文件图片格式jpg、png、jpeg、gif
    // 限制上传图片文件大小，不超过5MB
    // 上传图片数量限制最多20张
    // 保存图片上传记录，支持图片上传结果可查询、上传成功、上传失败、图片上传到素材库后可审核，支持查看审核状态；
    // 首先上传到oss返回名称以及url
    // 批量上传到抖店素材库，返回素材id以及url




    const fileList = ref([]);

    // 方法
    const OSSUPLOAD = reactive({

      uploaddragger_stats:true,

      // 上传文件改变时的状态
      handleChange: info => {

        // 上传文件夹是否为空
        
        if(true){

          tool.Fun_.message('error','上传文件夹不能为空，请选择文件夹！');
          
          return

        }
        
        const status = info.file.status;

        console.log('handleChange',info.file.originFileObj);

        // if (status !== 'uploading') {
          
        //   console.log(info.file, info.fileList);

        // }
        
        if (status === 'done') {
        
          console.log('success',info.file);

        } else if (status === 'error') {
          
          console.log('error',`${info.file.name} file upload failed.`);
        
        }

      },
      // 当文件被拖入上传区域时执行的回调功能
      handleDrop:(e)=> {
        console.log(e);
      },

      // 上传文件之前的钩子，参数为上传的文件，若返回 false 则停止上传。:判断文件大小、文件格式
      beforeUpload:file => {
        


        // console.log('beforeUpload',file);

        const isPNG = file.type === 'image/png';
        // console.log(!isPNG);

        if (!isPNG) {

          console.log('上传格式不支持',file.name);

        }

        return isPNG || Upload.LIST_IGNORE;
      
      },
      // 重置
      reset:()=>{
        fileList.value.length = 0;
      },

      // 进度条样式
      progress:{
        strokeColor: {
          '0%': '#108ee9',
          '100%': '#87d068',
        },
        strokeWidth: 3,
        format: percent => `${parseFloat(percent.toFixed(2))}%`,
        class: 'test',

      }


    })

    
    





    return {
      PAGEDATA,
      store,
      OSSUPLOAD,
      fileList,
      API,
    };
  }
}
</script>
<style scoped>
</style>