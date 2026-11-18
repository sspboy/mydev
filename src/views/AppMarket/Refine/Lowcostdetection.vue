<!-- 模板说明 -->
<template>
<!--内容部分 菜单 右侧列表 开始-->
<a-layout style="height: 100vh;width: 100vw;">

    
    
    <!--内容部分 菜单 右侧列表 开始-->
    <a-layout>

        
    

        <!--左侧 菜单组件  开始-->
        <menu_left :menudata="PAGEDATA.menudata"/> <!--局部组件-->
        <!--左侧 菜单组件  结束-->

        <a-layout-content class="content_border flex flex-col overflow-hidden">
            <!--head 导航组件  开始-->
            <menu_head />
            <!--head 导航组件  结束-->


            <div class="flex-1 flex overflow-hidden bg-gray-50">
                <!-- 左侧固定宽度区域 -->
                <div class="w-[300px] flex-shrink-0 overflow-y-auto bg-white border-r border-gray-200 p-4">
                    左侧菜单/导航
                </div>

                <!-- 中间自适应区域 -->
                <div class="flex-1 overflow-y-auto p-4">
                    中间主要内容

                </div>

                <!-- 右侧固定宽度区域 -->
                <div class="w-[300px] flex-shrink-0 overflow-y-auto bg-white border-l border-gray-200 p-4">
                    右侧详情/辅助信息
                </div>


            </div>



        </a-layout-content>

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
   name:'lowcostdetection',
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

            title:'低价检测',
            innerHeight: ref(window.innerHeight - 180), // 初始化列表高度

            menudata:{       // 菜单选中配置
                'key':'100',
                'openKeys':'Refine',
                },
            loading:true,         // 列表load状态
            justify:'center',     // 列表内容对齐：loading加载居中设定
            align:'center',       // 列表内容对齐：loading加载居中设定
            // 列表信息
            datalist:[],
            total_number:0,     // 内容总数
            List_conditions:ref({
                page:1
            })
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
