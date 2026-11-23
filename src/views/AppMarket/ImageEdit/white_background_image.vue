<template>

<!--调用组件 开始-->

<!--选择素材图片组件-->
<selectimg 
  v-if="PAGEDATA.selectimg_open" 
  v-on:add_img_callback="PAGEDATA.Add_Callback" 
  :data="PAGEDATA"
/>

<!--调用组件 结束-->

<!--内容部分 菜单 右侧列表 开始-->
<a-layout style="height: 100vh;width: 100vw;">

    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout>

      <!--左侧 菜单组件  开始-->
      <menu_left :menudata="PAGEDATA.menudata" /> <!--局部组件-->
      <!--左侧 菜单组件  结束-->

      <a-layout-content class="content_border flex flex-col h-screen overflow-hidden">

        <!--head 导航组件  开始-->
        <menu_head />
        <!--head 导航组件  结束-->

        <div  class="flex-shrink-0 p-4 border-b border-gray-200 bg-white">
            <a-space>

              <div class="text-sm">

                <a-cascader
                  v-model:value="OSSUPLOAD.folderId"
                  :options="netImageFolderOptions"
                  :load-data="OSSUPLOAD.loadNetImageFolder"
                  :display-render="OSSUPLOAD.getlable"
                  placeholder="请选择素材文件夹"
                  style="width: 100%;"
                  @change="OSSUPLOAD.changfile"
                  change-on-select
                />

              </div>

              <a-button type="dashed">添加本地图片</a-button>

              <a-button type="dashed" @click="PAGEDATA.changimgopen">添加素材图片</a-button>





            </a-space>
        </div>



        <div v-if="data.length===0" class="flex-1 overflow-y-auto bg-gray-50 p-4 flex justify-center">
          
          <!--justify_content-->

          <div class="w-122 h-22 mt-90 text-center">
            
            
            <!--显示图标-->
            <div class="m-3 text-base mb-10">
              <img src="/public/w_1.png" />
            </div>

            <div class="m-3 text-base mb-5">
              选择需要处理的图片素材 支持批量处理 平台自动检测
            </div>


            <!--选择本地图片 处理白底图-->
            <div class="m-3 text-base">
              <a-space>
                <a-upload
                  v-model:file-list="FUN.fileList"
                  name="file"
                  action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
                  @change="FUN.handleChange"
                >
                  <a-button>
                    <PlusOutlined />
                    本地图片
                  </a-button>
                </a-upload>


                <!--选择素材图片 处理白底图-->
                <a-button @click="PAGEDATA.changimgopen">
                  <PlusOutlined />
                  素材图片
                </a-button>


              </a-space>
            </div>

          </div>


        </div>

        <div v-else class="flex-1 overflow-y-auto bg-gray-50 p-4">

          <!--列表-->
          <a-list
            :grid="{ gutter:[0,10], column:4 }"
            size="default"
            :data-source="data"
          >
            <template #renderItem="{ item }">

              <a-list-item style="margin: 0; padding: 0 10px;">

                <a-card size="small" class="card_style" hoverable>
                  
                  <div class="flex justify-start">

                    <div class="rounded-md bg-blue-100 cursor w-[80px] flex-shrink-0">
                      <a-image
                        style="width: 80px;height: 80px;border-radius: 4px;"
                        :src="item.url"
                      />
                    </div>

                    <div class="ml-4 w-[80px] rounded-md bg-blue-100 flex-shrink-0">

                      <!--图片 待处理 loading图标-->
                      <div class="flex justify-center items-center" v-if="item.status === '0'" style="width: 80px;height: 80px;">
                        <a-spin size="small"/>
                      </div>
                      
                      <!--图片 处理成功 可预览-->
                      <span v-if="item.status === '1'">
                        <a-image
                        style="width: 80px;height: 80px;border-radius: 4px;"
                        :src="item.w_url"
                      />
                      </span>

                      <!--图片 处理失败 查看失败原因-->
                      <span v-if="item.status === '2'">

                      </span>

                      <!--图片 -->
                      <span v-if="item.status === '3'">处理失败</span>

                    </div>

                    <div class="ml-4 flex-1 text-left min-w-0">

                      <div class="mt-1 pb-2 text-nowrap eading-loose text-base text-gray-700 truncate">

                        {{ item.name }}

                      </div>

                      <div class="grid mt-2 grid-cols-2">

                        <!---任务处理状态--->
                        <div class="text-nowrap text-base truncate">
                          <template v-if="item.status === '0'">处理中ing</template>
                          <template v-else-if="item.status === '1'">处理成功</template>
                          <template v-else-if="item.status === '2'">处理失败</template>
                        </div>

                        <!---图片检测状态--->
                        <div class="text-nowrap text-base truncate">
                          <template v-if="item.detection === '0'">待检测ing</template>
                          <template v-else-if="item.status === '1'">检测通过</template>
                          <template v-else-if="item.status === '2'">检测驳回</template>
                        </div>

                      </div>
                      <!--图片检测失败的-原因说明-->
                      <p class="m-0 text-nowrap pt-1 eading-loose text-base truncate">

                        平台白底图检测返回结果

                      </p>

                    </div>

                  </div>

                </a-card>

              </a-list-item>
            </template>
          </a-list>
        </div>

        <div class="flex-shrink-0 h-[64px] pt-5 pl-4 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]" >
          <a-space>

              <a-button type="primary" @click="console.log('开始处理')">开始处理</a-button>

              <a-button type="dashed" @click="FUN.clearlist">清空列表</a-button>

              <a-button type="dashed" @click="PAGEDATA.changelogo">查看历史记录</a-button>

          </a-space>
        </div>

      </a-layout-content>


      <!--右侧容器 显示 上传素材日志 开始-->
      <a-layout-sider 
        :width="PAGEDATA.collopenwidth"
        :collapsed-width="PAGEDATA.collclosdwidth"
        v-model:collapsed="PAGEDATA.collapsed" 
        :trigger="null" collapsible>

        <div class="right_box">

          <div style="padding:20px;width: 500px;
            overflow-y: auto;
            overflow-x: hidden;">
              
          </div>

          <a-affix :offset-bottom="PAGEDATA.collbutton" >
              <div style="text-align: center;" class="pt-4">
                <a-space>

                </a-space>
              </div>
          </a-affix>

        </div>
      </a-layout-sider>
      <!--右侧容器 显示 上传素材日志 结束-->

    </a-layout>

</a-layout>

</template>

<script>
import { computed, defineAsyncComponent, markRaw, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useStore } from 'vuex';
import { InboxOutlined,PlusOutlined } from '@ant-design/icons-vue';
// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";

export default {
  components: {
    InboxOutlined,
    PlusOutlined,
    menu_left,
    menu_head,
    nav_pagination,
    selectimg: defineAsyncComponent(() => import('@/components/AppMarket/Douyinshop/ProductList/selectImg.vue'))
  },
  props: {
    data: { type: Object },
  },
  setup(props, ctx) {

    const store = useStore();// 共享数据
    const tool = new TOOL.TOOL()// 工具方法
    const API = new utils.A_Patch()// 请求接口地址合集
    const PAGEDATA = reactive({
      title: '白底图',
      menudata: {
        key: '105',
        openKeys: 'PicEdit'
      },
      collapsed:true,      // 右侧日志容器
      collopenwidth:500,    // 右侧日志容器展开时候的宽度
      collclosdwidth:0,     // 右侧日志容器收起时候的宽度
      collbutton:10,        // 底部按钮距离
      // 切换右侧组件
      changelogo:()=>{
        // PAGEDATA.open=true;
        // console.log('开启抽屉，查看历史记录')
        if(PAGEDATA.collapsed){ // 开启日志容器状态
          PAGEDATA.collapsed = !PAGEDATA.collapsed;
        }else{// 关闭状态
          PAGEDATA.collapsed = !PAGEDATA.collapsed;
        }
      },
      // 选择素材
      selectimg_open:false,           // 选择图片插件开启状态；
      setimg_name:'',                 // 添加图片的对象['PicList','long_img_List','white_img','video','des']
      // 图片组件获取地址后添加到页面容器：：：回调方法
      Add_Callback:(data)=>{
          var type = PAGEDATA.setimg_name;        // 添加类型
          if(type == 'long_img_List'){            // 判断回调type：：：3:4长图添加
              Longimg_Fun.add(data)               // 添加长图方法
          }else if(type == 'white_img'){          // 判断回调type：：：白底图添加
              whiteimg_Fun.add(data)              // 添加白底图方法
          }else if(type == 'video_info'){
              video_Fun.add(data)                 // 添加视频方法
          }else if(type == 'des'){                // 添加描述详情
              DES.add_img(data)
          }else if(type == 'spec_img'){           // 添加规格图片
              SPECS.add_img(data)
          }else if(type == 'tag_img'){            // 添加吊牌水洗标
              CATE.add_img(data)
          }
      },
      // 选择素材按钮方法
      changimgopen:()=>{
        PAGEDATA.selectimg_open = !PAGEDATA.selectimg_open;
        console.log(PAGEDATA.selectimg_open)
      }
    });


    const data = ref([
      {
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'123',// 任务id
        status:'0',// 任务状态0=处理中1=处理成功2=处理失败
        detection:'0', // 检测状态0=待检测-1=检测中-2=检测完毕
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800' // 白底图地址
      },
      {
        name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
        url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
        task_id:'123',// 任务id
        status:'1',// 任务状态0=处理中1=处理成功2=处理失败
        detection:'0', // 检测状态
        w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800' // 白底图地址
      },
      {
        name: 'Title 1',// 图片名称
        url:'',// 图片链接
        task_id:'',// 任务id
        status:'2',// 任务状态0=处理中1=处理程2=处理失败
        detection:'0', // 检测状态
        w_url:undefined // 白底图地址

      },
      {
                name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称

        title: 'Title 4',
      },
      {
                name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称

        title: 'Title 5',
      },
      {
                name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称

        title: 'Title 6',
      },
            {
                      name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称

        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 3',
      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 3',
      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 3',
      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      },
      {
        title: 'Title 3',
      },
      {
        title: 'Title 4',
      },
      {
        title: 'Title 5',
      },
      {
        title: 'Title 6',
      },
            {
        title: 'Title 1',
      },
      {
        title: 'Title 2',
      }
      
    ]);





    // 选择素材文件夹方式
    const OSSUPLOAD = reactive({

      // 选择上传的素材文件夹id
      folderId: ['0'], // 默认选择根目录


      // 异步加载联级选择器子文件夹
      loadNetImageFolder:(selectedOptions) => {
        
         const targetOption = selectedOptions[selectedOptions.length - 1];

         targetOption.loading = true;
         
         const folderId = targetOption.value;
         
         console.log(folderId)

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
                    isLeaf: false,
                }));

                Promise.all(targetOption.children).then(() => {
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

        // console.log('选择的文件夹id', OSSUPLOAD.folderId);

        if(OSSUPLOAD.folderId === undefined){ // 文件夹为空
          OSSUPLOAD.uploaddragger_stats = true; // 禁用上传拖拽
        }else if(OSSUPLOAD.folderId.length > 0){// 文件夹不为空
          OSSUPLOAD.uploaddragger_stats = false; // 启用上传拖拽
        }
      },
      // 获取选择labels
      getlable:(lable)=>{
        OSSUPLOAD.file_name = lable.labels.join('/')
        return lable.labels.join('/')
      },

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


    })

    // 联级选择器文件夹选项-初始默认值
    const netImageFolderOptions = ref([{
      value: '0',
      label: '素材库',
      isLeaf: false,
      children: OSSUPLOAD.convertTreeToCascader([])
    }]);
    // 联级选择器文件夹选项

    const FUN = reactive({

      // 选择本地图片
      fileList:ref([]),
      // 
      handleChange:()=>{
        console.log('选择本地图片')
      },
      // 选择素材图片

      // 选择存储文件夹 >> 

      // 开始处理

      // 查看历史记录

      // 清除表内容
      clearlist:()=>{
        console.log(data)
        data.value = []
      },

    })

    // 调用白底图处理接口

    // 返回结果写入日志列表
    

    return {
      PAGEDATA,
      store,
      data,
      FUN,
      OSSUPLOAD,
      netImageFolderOptions
    };
  }
}
</script>

<style scoped>
.right_box{height: 100%;width: 100%;border-left: 1px #f2f2f2 solid;}
.card_style{margin:0px;font-size: 12px;text-align: center;}
.justify_content{text-align: center;display: flex;align-items: center;/* 垂直居中 */justify-content: center;  /* 水平也居中，不需要可删 */}
</style>
