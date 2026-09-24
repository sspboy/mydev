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

            <!--选择素材文件夹-->
            <div style="margin: 20px 0;">
              
              <p class="font_size_12">请选择素材文件夹-<span style="color: red;">必填</span></p>
              
              <a-cascader
                    v-model:value="OSSUPLOAD.folderId"
                    :options="netImageFolderOptions"
                    :load-data="OSSUPLOAD.loadNetImageFolder"
                    placeholder="请选择素材文件夹"
                    style="width: 100%;"
                    @change="OSSUPLOAD.changfile"
                    change-on-select
                />
            
              </div>


            <a-upload-dragger
              v-model:fileList="fileList"
              name="file"
              :disabled="OSSUPLOAD.uploaddragger_stats"
              :max-count="10"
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

              <!--自定义列表样式-->
              <template #itemRender="{ file, actions }">
                
                <div class="res_list">

                  <a-row>

                    <!--上传预览图片 开始-->
                    <a-col :span="3">  
                      <div style="width: 40px;height: 40px;">
                        <img :src="file.thumbUrl" width="100%" style="border-radius: 4px;">
                      </div>
                    </a-col>
                    <!--上传预览图片 结束-->


                    <a-col :span="18" style="padding: 4px 0 0 0;">
                      <!--文件名称-->
                      <p class="res_list_title">
                        <a-tooltip>
                        <template #title>{{ file.name }}</template>
                        <a :style="file.status === 'error' ? 'color: red' : ''" >{{ file.name }}</a>
                        </a-tooltip>
                      </p>
                                            
                      <!--上传状态 上传中、成功、失败、失败原因：格式不符合、文件大小不符-->
                      <template v-if="file.status === 'type_error'">
                        <CloseCircleOutlined style="color:red" />上传失败-文件格式不符合
                      </template>

                      <template v-else-if="file.status==='size_error'">
                        <CloseCircleOutlined style="color:red" />上传失败-文件大小不符合
                      </template>

                      <!--上传完毕的情况-->
                      <template v-else-if="file.status === 'done'">
                        上传成功
                      </template>

                      <!--上传出错的情况-->
                      <template v-else-if="file.status === 'error'">
                        <CloseCircleOutlined style="color:red" />上传失败
                      </template>

                      <!--进度条-->
                        <a-progress
                            :percent="file.percent || 0"
                            size="small"
                            style="width: 120;"
                            :showInfo="false"
                          />

                      <!-- <span>{{ fileList }}</span> -->

                    </a-col>
                    <a-col :span="3" style="padding: 12px 0 0 0;text-align: center;">
                      <!--操作状态 删除 下载 预览-->
                      <a-space >
                        <!-- <a href="javascript:;" @click="actions.download"><DownloadOutlined /></a> -->
                        <a href="javascript:;" @click="actions.remove"><DeleteOutlined /></a>
                      </a-space>
                    </a-col>
                  </a-row>
                  

                  
                </div>
              </template>

            </a-upload-dragger>
          </div>

        
          <div style="margin: 20px auto;width: 340px;text-align: center; clear: both;">
            <a-space>
            <a-button type="dashed" @click="OSSUPLOAD.reset">清空上传列表</a-button>
            <a-button type="dashed" @click="PAGEDATA.changelogo">查看历史记录</a-button>
          </a-space>
          </div>


        </a-layout-content>

      </a-layout>
  </a-layout>


  <!--上传记录 开始-->
  <a-drawer
    v-model:open="PAGEDATA.open"
    class="custom-class"
    root-class-name="root-class-name"
    :root-style="{ color: 'blue' }"
    width="400"
    style="color: #999;"
    title="上传历史记录"
    placement="right"
  >
    <a-list item-layout="horizontal" :data-source="PAGEDATA.listdata">
    <template #renderItem="{ item }">

      <a-list-item>

        <template #extra>
          <a>
            <img
            width="50"
            alt="logo"
            src="https://gw.alipayobjects.com/zos/rmsportal/mqaQswcyDLcXyDKnZfES.png"
          /></a>
        </template>

        <div class="m_info">
          <p>{{ item.title }}</p>
          <p>上传日期：2026-12-12 12:12:12</p>
          <p>文件大小：10231MB 上传成功</p>
        </div>

      </a-list-item>
      
    </template>
  </a-list>

  <a-layout-footer class="footerStyle">

    <a-button type="dashed" @click="PAGEDATA.loadfun" :loading="PAGEDATA.load_status">点击加载更多</a-button>
  
  </a-layout-footer>
  
  </a-drawer>
  <!--上传记录 结束-->

</template>

<script>
import { computed,ref,reactive,onMounted,h,onUnmounted,defineAsyncComponent } from 'vue';
import { useStore } from 'vuex'
import { CloudUploadOutlined,DeleteOutlined,DownloadOutlined,CloseCircleOutlined} from '@ant-design/icons-vue';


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
    CloudUploadOutlined,DeleteOutlined,DownloadOutlined,CloseCircleOutlined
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
            'key':'115',
            'openKeys':'cloudstorage',
            },
        loading:true,         // 列表load状态
        justify:'center',     // 列表内容对齐：loading加载居中设定
        align:'center',       // 列表内容对齐：loading加载居中设定
        // 上传记录抽屉状态
        open:false,
        load_status:false,// 加载按钮状态
        changelogo:()=>{// 开启抽屉查看历史记录
          PAGEDATA.open=true;
        },
        // 加载更多按钮
        loadfun:()=>{
          PAGEDATA.load_status = true;
          setTimeout(() => {
            PAGEDATA.load_status = false;
          }, 3000);
        },
        listdata:[
          {
            title: '图片名称-上传成功',
            des:'描述',
            createtime:'20206-01-12 12:12:12',
            status:'上传成功',
            m_id:'素材id'

          },
          {
            title: '图片名称-上传失败',
          },
          {
            title: '图片名称-上传ing...',
          },
          {
            title: 'Ant Design Title 4',
          },
        ]

    })


    // 上传图片数量限制最多20张
    // 保存图片上传记录，支持图片上传结果可查询、上传成功、上传失败、图片上传到素材库后可审核，支持查看审核状态；
    // 首先上传到oss返回名称以及url
    // 批量上传到抖店素材库，返回素材id以及url




    const fileList = ref([]); // 上传文件列表


    // 方法
    const OSSUPLOAD = reactive({

      uploaddragger_stats:true, // 上传图片禁用状态

      // 上传文件改变时的状态
      handleChange: info => {
        
        const status = info.file.status;

        console.log('handleChange',info.file.originFileObj);

        if (status !== 'uploading') { // 上传中
          
          console.log(info.file, info.fileList);

        }
        
        if (status === 'done') { // 上传成功
        
          console.log('上传成功',info.file);

        } else if (status === 'error') { // 上传失败
          
          console.log('上传失败',`${info.file.name} file upload failed.`);
        
        }

      },
      // 当文件被拖入上传区域时执行的回调功能
      handleDrop:(e)=> {
        
        console.log(e);

      },

      // 上传文件之前的钩子，参数为上传的文件，若返回 false 则停止上传。:判断文件大小、文件格式
      beforeUpload:file => {
        
        console.log('beforeUpload',file);

        // 限制上传文件图片格式jpg、png、jpeg、gif、MP4
        const isPNG = file.type === 'image/png'; // 上传格式验证
        if (!isPNG) {
          file.status = 'type_error';// 上传文件格式不符合 
          console.log('上传格式不支持');
        }
                
        // 限制上传图片文件大小，不超过5MB
        const size = file.size/1048576; // kb 1,048,576字节=1mb
        console.log(size.toFixed(2)) // 小数点后2两位
        if(size.toFixed(2) > 5){
          file.status = 'size_error';// 大小超出限制u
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

      },

      // 选择上传的素材文件夹id
      folderId: [],

      // 将 treeData 转换为 Cascader 选项
      convertTreeToCascader:(nodes) => {
         if (!nodes || nodes.length === 0) return [];
         return nodes.map(node => ({
            value: String(node.key),
            label: node.title,
            isLeaf: node.isLeaf,
            children: node.children ? convertTreeToCascader(node.children) : undefined
         }));
      },

      // 异步加载联级选择器子文件夹
      loadNetImageFolder:(selectedOptions) => {
        
         const targetOption = selectedOptions[selectedOptions.length - 1];

         targetOption.loading = true;
         
         const folderId = targetOption.value;
         
        //  console.log(folderId)

         tool.Http_.post(API.AppSrtoreAPI.material.getfolder, {

            "folder_id": folderId,
            "page_num": 1,
            "page_size": 100

         }).then((res) => {
            
            const child_folder_list = res.data.data.folder_info.child_folder;
            
            if (child_folder_list.length > 0) {
                  targetOption.children = child_folder_list.map(obj => ({
                     value: String(obj.folder_id),
                     label: obj.folder_name,
                     isLeaf: true
                  }));
                  
                  // 检查子文件夹是否还有子文件夹
                  const checks = targetOption.children.map(child => {
                     return tool.Http_.post(API.AppSrtoreAPI.material.getfolder, {
                        "folder_id": child.value,
                        "page_num": 1,
                        "page_size": 10
                     }).then((childRes) => {
                        const grandChildren = childRes.data.data.folder_info.child_folder;
                        child.isLeaf = grandChildren.length === 0;
                     });
                  });
                  
                  Promise.all(checks).then(() => {
                     targetOption.loading = false;
                     netImageFolderOptions.value = [...netImageFolderOptions.value];
                  });
            } else {
                  targetOption.isLeaf = true;
                  targetOption.loading = false;
                  netImageFolderOptions.value = [...netImageFolderOptions.value];
            }
         });
      },

      // 文件夹-选择器-change事件
      changfile:()=>{

        console.log('选择的文件夹id', OSSUPLOAD.folderId);

        if(OSSUPLOAD.folderId === undefined){ // 文件夹为空
          OSSUPLOAD.uploaddragger_stats = true; // 禁用上传拖拽
        }else if(OSSUPLOAD.folderId.length > 0){// 文件夹不为空
          OSSUPLOAD.uploaddragger_stats = false; // 启用上传拖拽
        }

      },

      // 单张上传图片type=文件类型；f_id=文件夹id；url=文件网络地址；m_name=文件名称；
      uploadmaterial:(type, f_id, url, m_name)=>{

        if(type === 'video'){// 视频类型

          // 图片上传

          axios.post(API.AppSrtoreAPI.material.uploadmaterial,{
              "folder_id":"73112553900749130501507",
              "url": "https://gw.alicdn.com/bao/uploaded/i3/3342195080/O1CN01JdzQ2m1nOgp1B8hpU_!!3342195080.jpg",
              "material_name":"test"
          })

          return ''

        }else if(type === 'image'){// 图片类型
          
          // 视频上传

          return ''
          
        }

        
        

        
      },
      // 视频上传

    })


    // 联级选择器文件夹选项-初始默认值
    const netImageFolderOptions = ref([{
      value: '0',
      label: '素材库',
      isLeaf: false,
      children: OSSUPLOAD.convertTreeToCascader([])
    }]);// 联级选择器文件夹选项
    

    // 素材上传记录方法
    const MATERIALUPLOADRECORD = reactive({
      
      // 素材上传记录
      upload_record:[],

      // 素材审核状态
      audit_status:[],

      // 保存上传记录到redis

      // 查询素材上传记录

      // 查询素材审核状态


    })

    
    





    return {
      PAGEDATA,
      store,
      OSSUPLOAD,
      fileList,
      API,
      netImageFolderOptions
    };
  }
}
</script>
<style scoped>
.res_list{border: 1px silver dotted;padding: 4px;margin: 10px 0 10px 0;border-radius: 4px;height: 50px;}
.res_list_title{width: 100px;overflow: hidden;margin: 0;float: left;margin-right: 20px;}
.footerStyle{text-align: center;background-color: #fff;padding: 0;margin-top: 20px;}
.m_info{font-size: 12px;}
.m_info p{font-size: 12px;margin: 0;padding: 0;}
.ant-list-item{padding:10px 0;}

</style>