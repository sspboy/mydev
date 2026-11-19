<!-- 模板说明 -->
<template>
<!--内容部分 菜单 右侧列表 开始-->
<a-layout style="height: 100vh;width: 100vw;">

    
    
    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout>

        <!--左侧 菜单组件  开始-->
        <menu_left :menudata="PAGEDATA.menudata"/>
        <!--左侧 菜单组件  结束-->

        <a-layout-content class="content_border flex flex-col overflow-hidden" style="background-color: #f6f7f9">
            
        <!--head 导航组件  开始-->
        <menu_head />


        <!--head 导航组件  结束-->
        <div class="relative flex-1 overflow-hidden">

          <div class="absolute inset-y-0 left-0 bg-white border-r border-gray-200 p-4" style="width: 300px;">
            左侧菜单/导航
          </div>

          <div class="absolute inset-y-0 right-0 flex flex-col" style="width: calc(100% - 300px);">
            <div class="flex-shrink-0 p-4 border-b border-gray-200 bg-white">
              顶部筛选/操作区
            </div>
            <div class="flex-1 overflow-y-auto bg-gray-50 p-4">
              中间主要内容
            </div>

            <div class="flex-shrink-0 h-[64px] pt-5 pl-4 bg-white border-t border-gray-200 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
              底部 Footer
            </div>
          </div>
        </div>

            

        </a-layout-content>
        
        <a-button type="" @click="PAGEDATA.changelogo">查看右侧画布</a-button>

        <!--右侧容器 画布 开始-->
        <a-layout-sider
          :width="PAGEDATA.collopenwidth"
          :collapsed-width="PAGEDATA.collclosdwidth"
          v-model:collapsed="PAGEDATA.collapsed"
          :trigger="null" collapsible>
        </a-layout-sider>
        <!--右侧容器 画布 结束-->

      </a-layout>
  </a-layout>
</template>
<script>
import { computed,ref,reactive,onMounted,h,onUnmounted } from 'vue';

// 网络请求工具引用
import axios from "axios";
import { useStore } from 'vuex'

import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';

// 组件引用=====开始
import menu_left from '@/components/layout/menu_left.vue'
import menu_head from "@/components/layout/menu_head.vue";
import nav_pagination from "@/components/nav_pagination.vue";
// 组件引用=====开始
export default {
   name:'bugworddetection',
   components:{
        menu_left,
        menu_head,
        nav_pagination
   },
props: {
   data:{typr:Object}
},
setup(props,ctx) {
    const store = useStore();// 共享数据
    const tool = new TOOL.TOOL()            // 工具方法
    const API = new utils.A_Patch()         // 请求接口地址合集
    // 组件挂之后---请求数据===============================开始
    const PAGEDATA = reactive({

            title:'违禁词检测',
            innerHeight: ref(window.innerHeight - 180), // 初始化列表高度

            menudata:{       // 菜单选中配置
                'key':'101',
                'openKeys':'Refine',
                },
            collapsed:true,       // 右侧日志容器
            collopenwidth:500,    // 右侧日志容器展开时候的宽度
            collclosdwidth:0,     // 右侧日志容器收起时候的宽度
            collbutton:10,        // 底部按钮距离
            loading:true,         // 列表load状态
            justify:'center',     // 列表内容对齐：loading加载居中设定
            align:'center',       // 列表内容对齐：loading加载居中设定
            // 列表信息
            datalist:[],
            total_number:0,     // 内容总数
            List_conditions:ref({
                page:1
            }),
            // 开启抽屉查看历史记录
            changelogo:()=>{
              if(PAGEDATA.collapsed){ // 开启
                PAGEDATA.collapsed = !PAGEDATA.collapsed;
              }else{// 关闭状态
                PAGEDATA.collapsed = !PAGEDATA.collapsed;
              }
            },
    })

       return{
            PAGEDATA,
            store
       }
   }
}
</script>
<style scoped>
</style>
