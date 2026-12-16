<template>

<!--调用组件 开始-->

<!--选择素材图片组件-->
<selectimg 
  v-if="PAGEDATA.selectimg_open" 
  v-on:add_img_callback="white_task.from.Add_Callback" 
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

        <div class="flex-shrink-0 p-4 border-b border-gray-200 bg-white">
          
            <a-space>

              <div class="text-sm w-122">
                <a-cascader
                  v-model:value="white_task.OSSUPLOAD.folderId"
                  :options="white_task.netImageFolderOptions.value"
                  :load-data="white_task.from.loadNetImageFolder"
                  :display-render="white_task.from.getlable"
                  placeholder="选择存储白底图的素材文件夹"
                  style="width: 100%;"
                  @change="white_task.from.changfile"
                  change-on-select
                />
                
              </div>

                <a-upload
                  v-model:file-list="white_task.OSSUPLOAD.localfileList"
                  name="file"
                  :max-count="10"
                  :multiple="true"
                  :before-upload="white_task.from.beforeUpload"
                  :action="API.AppSrtoreAPI.oss.UploadImage"
                  :data="fromdata.upload_data"
                  :showUploadList="false"
                  @change="white_task.from.handleChange"
                >
                  <a-button type="dashed">
                    <PlusOutlined />
                    本地图片
                  </a-button>
                </a-upload>

              <a-button type="dashed" @click="PAGEDATA.changimgopen">
                <PlusOutlined /> 素材图片
              </a-button>

              <a-button type="" @click="whitelist.post">请求日志列表</a-button>

            </a-space>
        </div>



        <div v-if="WHITEDATA.list.length===0" class="flex-1 overflow-y-auto bg-gray-50 p-4 flex justify-center">
          
          <!--暂无数据的列表样式-->

          <div class="w-122 h-22 mt-90 text-center">

            <!--显示图标-->
            <div class="m-3 text-base mb-6">
              <img src="/public/w_1.png" />
            </div>
            <div class="m-3 text-base mb-5">
              暂无图片
            </div>
            <div class="m-3 text-base mb-5">
              添加图片素材 支持批量 自动检测
            </div>

          </div>


        </div>

        <div v-else class="flex-1 overflow-y-auto bg-gray-50 py-4">

          <!--列表-->
          <a-list
            :grid="{ gutter:[0,10], column:5 }"
            size="default"
            :data-source="WHITEDATA.list"
          >
            <template #renderItem="{ item,index }">

              <a-list-item style="margin: 0; padding: 0 10px;">

                <a-card size="small" class="card_style" hoverable>
                  
                  <!--处理图片 白底图-->
                  <div class="flex justify-center pt-2">


                    <!--原始图片-->
                    <div class="rounded-md p-1 border border-gray-200 cursor w-[80px] flex-shrink-0">
                      <a-image
                        style="height: 76px;"
                        :src="item.url"
                        fallback="/src/assets/image_defule.png" 
                      />
                    </div>


                    <!--处理好的白底图片-->
                    <div class="ml-4 w-[80px] rounded-md border border-gray-200 flex-shrink-0">

                      <!--图片 待处理 loading图标-->
                      <div class="flex justify-center items-center" v-if="item.status === '0'" style="width: 80px;height: 80px;">
                        
                        <div class="mt-4">
                          <a-spin size="small"/>
                          <p class="text-sm text-gray-300">处理中</p>
                        </div>

                      </div>
                      
                      <!--图片 处理成功 可预览-->
                      <span v-else-if="item.status === '1'">
                        <a-image
                          style="height: 80px;border-radius: 4px;"
                          :src="item.w_url"
                          fallback="/src/assets/image_defule.png" 
                        />
                      </span>

                      <!--图片 处理失败 -->
                      <div 
                        v-else-if="item.status === '2'" 
                        class="flex justify-center items-center text-sm text-red-300" 
                        style="width: 80px;height: 80px;">
                        <div class="mt-4">
                          <ExclamationCircleOutlined two-tone-color="#eb2f96" style="font-size: 18px;"/>
                          <br />
                          处理失败
                        </div>
                      </div>


                      
                      <!--等待处理-->
                      <div 
                        v-else-if="item.status === undefined" 
                        class="flex-1 flex items-center justify-center text-sm text-gray-300" 
                        style="width: 80px;height: 80px;">
                        <div class="mt-4">
                          <CoffeeOutlined two-tone-color="#eb2f96" style="font-size: 18px;" />
                          <br />
                          等待处理
                        </div>
                      </div>

                    </div>

                  </div>


                  <!--图片名称-->
                  <div class="mt-1 pt-2 text-nowrap eading-loose text-base text-gray-700 truncate">

                    {{ item.name }}

                  </div>

                  <!--处理状态-->
                  <div class=" flex-1 text-left min-w-0 h-6">

                    <!--图片检测失败的-原因说明-->
                    <p class="m-0 text-nowrap pt-1 eading-loose text-base truncate">

                      <!--图片素材上传-审核状态 1-等待审核; 2-审核中; 3-通过; 4-拒绝;注意：只有AuditStatus=3时ByteUrl才会返回；-->
                      <a-tag v-if="item.audit_status === undefined" class="text-sm">素材等待上传...</a-tag>
                      <a-tag v-else-if="item.audit_status === '1'" class="text-sm">素材等待审核</a-tag>
                      <a-tag v-else-if="item.audit_status === '2'" class="text-sm" color="orange">
                      素材审核中
                      </a-tag>
                      <a-tag v-else-if="item.audit_status === '3'" class="text-sm" color="#87d068">素材审核通过</a-tag>
                      <a-tag v-else-if="item.audit_status === '4'" class="text-sm" color="#ff4d4f">素材拒绝</a-tag>

                      <!--白底图合规-审核状态 undefined=待审核 0=审核中-1=审核通过-2=审核驳回 -->
                      <a-tag v-if="item.detection === undefined" class="text-sm">白底图等待审核...</a-tag>
                      <a-tag v-else-if="item.detection === '0'" class="text-sm" color="orange">白底图审核中</a-tag>
                      <a-tag v-else-if="item.detection === '1'" class="text-sm" color="#87d068">白底图审核通过</a-tag>
                      <a-tag v-else-if="item.detection === '2'" class="text-sm" color="#ff4d4f">
                        <a-tooltip>
                          <template #title>{{ item.error_msg }}</template>
                          白底图审核驳回
                        </a-tooltip>
                      </a-tag>

                    </p>

                  </div>

                  <template #actions>
                      <a-button 
                        type="primary" 
                        ghost
                        size="small" 
                        class="font_size_12"
                        :disabled="item.status !== undefined"
                        @click="white_task.OneCreateTask.Addone(item)"
                      >
                        处理
                      </a-button>
                      <!-- <a href="#" class="font_size_12" @click.prevent="console.log('预览')">对比</a> -->
                      <a href="#" class="font_size_12" @click.prevent="whitelist.detaile.open(item)">详情</a>

                      <a href="#" class="font_size_12" @click.prevent="white_task.from.handleDelete(index)">删除</a>
                  </template>

                </a-card>

              </a-list-item>
            </template>
          </a-list>
        </div>

        <div class="flex-shrink-0 h-[64px] pt-5 pl-4 pr-8 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]" >
          <a-space>

              <a-button type="dashed" @click="white_task.from.clearlist">清空列表</a-button>

              <a-button 
                type="dashed" 
                @click="LOG.changelogo"
                >
                查看历史记录</a-button>

                <a-button type="dashed" @click="LOG.ADD.post">测试添加日志</a-button>

          </a-space>

          <nav_pagination :fandata="PAGEDATA" v-on:complete="page_turning"/>

        </div>

      </a-layout-content>

      <!--右侧抽屉 白底图片详情 开始-->
      <a-drawer
        v-model:open="PAGEDATA.open"
        title="白底图片详情"
        placement="right"
        width="420"
      >
        <div class="font_size_12">

          <p>图标标题：{{ WHITEDATA.detaile_data.name }}</p>
          
          <div class="h-[100px] w-full">
            <img 
              class="h-[100px]"
              src="https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800" />
          </div>

          <div class="h-[100px] w-full">
            <img 
              class="h-[100px]"
              :src="WHITEDATA.detaile_data.w_url" />
          </div>

          <div>素材上传状态</div>
          <div>素材审核状态</div>
          <div>白底图处理状态</div>
          <div>白底图审核结果</div>
          <div>白底图驳回原因</div>

        </div>

        <template #footer>
          <a-button @click="PAGEDATA.afterOpenChange">关闭</a-button>
        </template>
      </a-drawer>
      <!--右侧抽屉 图片详情 结束-->

      <!--右侧容器 显示 上传素材日志 开始-->
      <a-layout-sider 
        :width="LOG.data.collopenwidth"
        :collapsed-width="LOG.data.collclosdwidth"
        v-model:collapsed="LOG.data.collapsed"
        style="border-left: 1px #f2f2f2 solid;"
        :trigger="null" collapsible>

        <div class="w-[500px] flex flex-col h-screen overflow-hidden ">

          <!-- 新增：顶部标题容器 -->
          <header class="h-15 flex items-center justify-between px-4 pt-4 border-b border-gray-200 bg-white shrink-0">

            <h2 class="text-lg font-semibold text-gray-800">操作日志</h2>
            <!-- 可以在这里放一些操作图标，比如关闭按钮 -->
            <a-button type="text" shape="circle" icon="关闭" @click="LOG.changelogo" />

          </header>


          <!-- 上半部分：自由高度，占据剩余所有空间，内容超出时内部滚动 -->
          <main class="flex-1 overflow-y-auto bg-gray-50">
            
            <div class="bg-white rounded shadow h-full">

              <!--列表数据 为空 loading加载-->

              <!--列表数据 不为空-->
              <a-list
                  item-layout="horizontal" 
                  :data-source="LOG.listdata"
                  :loading="LOG.load_status"
                  class="h-full"
                >
                <template #renderItem="{ item }">
                  <a-list-item>

                  </a-list-item>
                </template>
              </a-list>

            </div>
          </main>

          <!-- 下半部分：固定高度（例如底部操作栏） -->
          <footer class="h-21 flex border-t border-gray-100 items-center justify-center shrink-0">
            <a-space>
              <a-button type="dashed">加载更多</a-button>
              <a-button type="dashed" @click="LOG.changelogo">取消</a-button>
            </a-space>
          </footer>
        </div>
      </a-layout-sider>
      <!--右侧容器 显示 上传素材日志 结束-->

    </a-layout>

</a-layout>

</template>

<script>
import { computed, defineAsyncComponent, markRaw, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useStore } from 'vuex';
import { InboxOutlined,PlusOutlined,ExclamationCircleOutlined,CoffeeOutlined } from '@ant-design/icons-vue';
// 网络请求工具引用
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";


import {LOG_FUN} from "@/assets/douyinshop/whiteImage/Op_log.js" // 白底图日志方法
import * as WHITE_TASK from "@/assets/douyinshop/whiteImage/CreateWhiteIMG" // 创建白底图任务方法
import { WHITEDATA,WHITELIST } from '@/assets/douyinshop/whiteImage/SelectListFunction';// 列表数据


export default {
  components: {
    InboxOutlined,
    PlusOutlined,
    ExclamationCircleOutlined,
    CoffeeOutlined,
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
    
    // 页面绑定数据
    const PAGEDATA = reactive({
      title: '白底图',
      menudata: {
        key: '105',
        openKeys: 'PicEdit'
      },
      // 查询组件配置
      List_conditions:reactive({
        "page":1,            // 当前页面
        "size":10,           // 显示数量
      }),

      // 右侧抽屉开关状态
      open: false,

      // 素材组件开关状态
      selectimg_open:false,

      // 抽屉开关完成后的状态同步
      afterOpenChange: () => {
        PAGEDATA.open = !PAGEDATA.open;
      },
      // 素材库组件开关
      changimgopen:()=>{
        PAGEDATA.selectimg_open = !PAGEDATA.selectimg_open;
      },

    });

    
    // ===============================白底图任务处理方式
    const white_task = new WHITE_TASK.WHITE_TASK()
    const fromdata = WHITE_TASK.FromData // 本地图片上传绑定对象

    // ===============================日志调用方法开始
    const LOG = new LOG_FUN()

    // 列表方法初始化
    const whitelist = new WHITELIST()
    whitelist.pagedata = PAGEDATA;

    // 【翻页-组件 回调方法】========================================开始
    const page_turning = (data)=>{

        navData.value.page = data.page;

        navData.value.size = data.page_size;

    }
    

    return {
      PAGEDATA,
      store,
      API,
      LOG,
      white_task,
      page_turning,
      WHITEDATA,
      whitelist,
      fromdata

    };
  }
}
</script>

<style scoped>
.right_box{height: 100%;width: 100%;border-left: 1px #f2f2f2 solid;}
.card_style{margin:0px;font-size: 12px;text-align: center;}
.justify_content{text-align: center;display: flex;align-items: center;/* 垂直居中 */justify-content: center;  /* 水平也居中，不需要可删 */}
</style>
